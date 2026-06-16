/**
 * GB DisasterScope — EONET API Service Layer
 * Handles all communication with NASA EONET API v3
 */

import { EONET_ENDPOINTS, GB_BBOX_QUERY, GB_BBOX_EXTENDED, getEventCoordinates, isInGBRegion } from './utils.js';

// ============================================================
// STATE
// ============================================================
let cachedCategories = null;
let lastFetchTime = null;

// ============================================================
// CORE FETCH WRAPPER
// ============================================================
async function fetchJSON(url, retries = 2) {
    for (let attempt = 0; attempt <= retries; attempt++) {
        try {
            const response = await fetch(url);
            if (!response.ok) {
                if (response.status === 429) {
                    // Rate limited — wait and retry
                    const waitMs = (attempt + 1) * 5000;
                    console.warn(`⚠️ Rate limited. Waiting ${waitMs}ms before retry...`);
                    await new Promise(r => setTimeout(r, waitMs));
                    continue;
                }
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            return await response.json();
        } catch (err) {
            if (attempt === retries) {
                console.error(`❌ API fetch failed after ${retries + 1} attempts:`, url, err);
                throw err;
            }
            console.warn(`⚠️ Attempt ${attempt + 1} failed, retrying...`, err.message);
            await new Promise(r => setTimeout(r, 2000));
        }
    }
}

// ============================================================
// EVENT ENDPOINTS
// ============================================================

/**
 * Fetch currently open events in/near Gilgit Baltistan
 */
export async function fetchActiveEvents() {
    const url = `${EONET_ENDPOINTS.events}?bbox=${GB_BBOX_QUERY}&status=open`;
    console.log('🔄 Fetching active events:', url);
    const data = await fetchJSON(url);
    lastFetchTime = new Date();
    return data.events || [];
}

/**
 * Fetch events within a date range for historical analysis
 */
export async function fetchHistoricalEvents(startDate, endDate, status = 'all') {
    let url = `${EONET_ENDPOINTS.events}?bbox=${GB_BBOX_QUERY}&status=${status}`;
    if (startDate) url += `&start=${startDate}`;
    if (endDate) url += `&end=${endDate}`;
    console.log('🔄 Fetching historical events:', url);
    const data = await fetchJSON(url);
    return data.events || [];
}

/**
 * Fetch events by category for the GB region
 */
export async function fetchEventsByCategory(categoryId, days = 365) {
    const url = `${EONET_ENDPOINTS.events}?bbox=${GB_BBOX_QUERY}&category=${categoryId}&status=all&days=${days}`;
    console.log(`🔄 Fetching ${categoryId} events:`, url);
    const data = await fetchJSON(url);
    return data.events || [];
}

/**
 * Fetch recent events (last N days)
 */
export async function fetchRecentEvents(days = 30) {
    const url = `${EONET_ENDPOINTS.events}?bbox=${GB_BBOX_QUERY}&status=all&days=${days}`;
    console.log(`🔄 Fetching events from last ${days} days:`, url);
    const data = await fetchJSON(url);
    return data.events || [];
}

/**
 * Fetch GeoJSON format events for map rendering
 */
export async function fetchEventsGeoJSON(status = 'all', days = 365) {
    const url = `${EONET_ENDPOINTS.eventsGeoJSON}?bbox=${GB_BBOX_QUERY}&status=${status}&days=${days}`;
    console.log('🔄 Fetching GeoJSON events:', url);
    return await fetchJSON(url);
}

/**
 * Fetch a large batch of historical events for ML training
 * Fetches multiple year ranges to build a comprehensive dataset
 */
export async function fetchMLTrainingData() {
    console.log('🧠 Fetching ML training data...');
    const allEvents = [];
    const currentYear = new Date().getFullYear();

    // Fetch data year by year going back 5 years
    for (let year = currentYear - 5; year <= currentYear; year++) {
        try {
            const start = `${year}-01-01`;
            const end = year === currentYear ? undefined : `${year}-12-31`;
            const events = await fetchHistoricalEvents(start, end);
            allEvents.push(...events);
            console.log(`  📅 ${year}: ${events.length} events`);
            // Small delay to avoid rate limiting
            await new Promise(r => setTimeout(r, 500));
        } catch (err) {
            console.warn(`  ⚠️ Failed to fetch ${year} data:`, err.message);
        }
    }

    // Deduplicate by event ID
    const seen = new Set();
    const unique = allEvents.filter(e => {
        if (seen.has(e.id)) return false;
        seen.add(e.id);
        return true;
    });

    console.log(`🧠 ML training data: ${unique.length} unique events`);
    return unique;
}

// ============================================================
// METADATA ENDPOINTS
// ============================================================

/**
 * Fetch all event categories
 */
export async function fetchCategories() {
    if (cachedCategories) return cachedCategories;
    const data = await fetchJSON(EONET_ENDPOINTS.categories);
    cachedCategories = data.categories || [];
    return cachedCategories;
}

/**
 * Fetch all event sources
 */
export async function fetchSources() {
    const data = await fetchJSON(EONET_ENDPOINTS.sources);
    return data.sources || [];
}

// ============================================================
// DATA PROCESSING HELPERS
// ============================================================

/**
 * Filter events to only those within the strict GB bounding box
 */
export function filterToGBRegion(events, extended = true) {
    return events.filter(event => {
        const coords = getEventCoordinates(event);
        if (!coords) return false;
        return isInGBRegion(coords.lat, coords.lng, extended);
    });
}

/**
 * Sort events by date (most recent first)
 */
export function sortEventsByDate(events, ascending = false) {
    return [...events].sort((a, b) => {
        const dateA = a.geometry?.[a.geometry.length - 1]?.date || '';
        const dateB = b.geometry?.[b.geometry.length - 1]?.date || '';
        return ascending
            ? new Date(dateA) - new Date(dateB)
            : new Date(dateB) - new Date(dateA);
    });
}

/**
 * Get the last fetch timestamp
 */
export function getLastFetchTime() {
    return lastFetchTime;
}

/**
 * Comprehensive data fetch for initial load
 * Returns all data needed by the dashboard
 */
export async function fetchAllData() {
    console.log('🚀 Starting comprehensive data fetch...');

    const [activeEvents, recentEvents, categories] = await Promise.all([
        fetchActiveEvents().catch(err => { console.warn('Active events failed:', err); return []; }),
        fetchRecentEvents(365).catch(err => { console.warn('Recent events failed:', err); return []; }),
        fetchCategories().catch(err => { console.warn('Categories failed:', err); return []; })
    ]);

    console.log(`✅ Data fetch complete:
    Active: ${activeEvents.length}
    Recent (365d): ${recentEvents.length}
    Categories: ${categories.length}`);

    return {
        activeEvents: sortEventsByDate(activeEvents),
        recentEvents: sortEventsByDate(recentEvents),
        allEvents: sortEventsByDate([...new Map([...activeEvents, ...recentEvents].map(e => [e.id, e])).values()]),
        categories,
        fetchTime: lastFetchTime
    };
}

console.log('✅ API module loaded');
