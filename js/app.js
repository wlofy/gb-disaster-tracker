/**
 * GB DisasterScope — Main Application Orchestrator
 * Initializes all modules and coordinates data flow
 */

import { REFRESH_INTERVAL, calculateRiskScore, getEventDate } from './utils.js';
import { fetchAllData, fetchMLTrainingData, fetchActiveEvents, sortEventsByDate } from './api.js';
import { initMap, updateEventMarkers, updateHeatOverlay, flyToEvent, highlightGBRegion } from './map.js';
import { createAllCharts, resizeAllCharts } from './charts.js';
import { trainModels, getSeasonalInsight, generatePredictionSummary } from './ml.js';
import {
    initDashboard, updateStats, renderEventList, renderPredictions,
    renderSeasonalInsight, showLoading, hideLoading, showMLProgress,
    hideMLProgress, showError, switchView
} from './dashboard.js';

// ============================================================
// APPLICATION STATE
// ============================================================
let appState = {
    map: null,
    data: null,
    mlResults: null,
    charts: null,
    refreshTimer: null,
    initialized: false
};

// ============================================================
// INITIALIZATION
// ============================================================
async function init() {
    console.log(`
╔══════════════════════════════════════════════╗
║       🛰️  GB DisasterScope v1.0              ║
║       Gilgit Baltistan Disaster Tracker      ║
║       Powered by NASA EONET API v3           ║
╚══════════════════════════════════════════════╝
    `);

    try {
        // 1. Initialize dashboard UI
        initDashboard(handleEventClick);
        showLoading('Connecting to NASA EONET satellite network...');

        // 2. Initialize map
        appState.map = initMap('map-container');
        highlightGBRegion(appState.map);

        // 3. Fetch primary data
        showLoading('Downloading natural event data...');
        appState.data = await fetchAllData();

        // 4. Populate map and event list
        updateEventMarkers(appState.map, appState.data.allEvents);
        updateHeatOverlay(appState.map, appState.data.allEvents);
        renderEventList(appState.data.allEvents);

        // 5. Update stats
        const riskScore = calculateRiskScore(
            appState.data.activeEvents.length,
            appState.data.allEvents.filter(e => {
                const d = getEventDate(e);
                return d && (Date.now() - new Date(d).getTime()) < 30 * 24 * 3600 * 1000;
            }).length,
            new Date().getMonth()
        );
        updateStats({ ...appState.data, riskScore });

        // 6. Create charts
        showLoading('Generating analytics visualizations...');
        await new Promise(r => setTimeout(r, 300)); // let DOM settle
        appState.charts = createAllCharts(appState.data.allEvents);

        // 7. Render seasonal insight
        const seasonalInsight = getSeasonalInsight(new Date().getMonth());
        renderSeasonalInsight(seasonalInsight);

        hideLoading();
        appState.initialized = true;

        // 8. Train ML models (background, non-blocking)
        trainMLInBackground();

        // 9. Set up auto-refresh
        appState.refreshTimer = setInterval(refreshData, REFRESH_INTERVAL);

        // 10. Set up event listeners
        setupEventListeners();

        console.log('✅ Application fully initialized!');

    } catch (err) {
        console.error('❌ Initialization failed:', err);
        hideLoading();
        showError(`Failed to initialize: ${err.message}. Check your internet connection and try refreshing.`);
    }
}

// ============================================================
// ML TRAINING (Background)
// ============================================================
async function trainMLInBackground() {
    try {
        showMLProgress('🧠 Training ML models...');

        // Use all available events for training
        const trainingData = appState.data.allEvents;
        console.log('🧠 Starting ML training with', trainingData.length, 'events');

        appState.mlResults = await trainModels(trainingData);

        // Update predictions panel
        renderPredictions(appState.mlResults);

        // Update risk score with ML-informed value
        updateStats({
            ...appState.data,
            riskScore: appState.mlResults.overallRiskScore
        });

        hideMLProgress();
        console.log('✅ ML training complete');

    } catch (err) {
        console.warn('⚠️ ML training failed (non-critical):', err);
        hideMLProgress();

        // Still render baseline predictions
        const { trainModels: fallback } = await import('./ml.js');
        const baselineResults = await fallback([]);
        renderPredictions(baselineResults);
    }
}

// ============================================================
// DATA REFRESH
// ============================================================
async function refreshData() {
    if (!appState.initialized) return;
    console.log('🔄 Refreshing data...');

    try {
        const newActive = await fetchActiveEvents();
        const sorted = sortEventsByDate(newActive);

        // Merge with existing data
        const existingIds = new Set(appState.data.allEvents.map(e => e.id));
        const newEvents = sorted.filter(e => !existingIds.has(e.id));

        if (newEvents.length > 0) {
            console.log(`🆕 ${newEvents.length} new events detected`);
            appState.data.allEvents = sortEventsByDate([...newEvents, ...appState.data.allEvents]);
        }

        appState.data.activeEvents = sorted;

        // Update UI
        updateEventMarkers(appState.map, appState.data.allEvents);
        updateHeatOverlay(appState.map, appState.data.allEvents);
        renderEventList(appState.data.allEvents);
        updateStats(appState.data);

    } catch (err) {
        console.warn('⚠️ Refresh failed:', err.message);
    }
}

// ============================================================
// EVENT HANDLERS
// ============================================================
function handleEventClick(event) {
    if (appState.map) {
        flyToEvent(appState.map, event);
        // Switch to map view if not already there
        switchView('map');
    }
}

function setupEventListeners() {
    // Window resize
    let resizeTimeout;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            if (appState.map) appState.map.invalidateSize();
            resizeAllCharts();
        }, 250);
    });

    // Category filter changes
    window.addEventListener('filter-changed', (e) => {
        const { category } = e.detail;
        if (!appState.data) return;

        // Re-render event list (filtering happens inside renderEventList)
        renderEventList(appState.data.allEvents);

        // Update map markers based on filter
        let filtered = appState.data.allEvents;
        if (category !== 'all') {
            filtered = filtered.filter(ev =>
                ev.categories?.some(c => c.id === category)
            );
        }
        updateEventMarkers(appState.map, filtered);
        updateHeatOverlay(appState.map, filtered);
    });

    // Manual refresh button
    const refreshBtn = document.getElementById('btn-refresh');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', async () => {
            refreshBtn.classList.add('spinning');
            await refreshData();
            setTimeout(() => refreshBtn.classList.remove('spinning'), 1000);
        });
    }
}

// ============================================================
// BOOT
// ============================================================
document.addEventListener('DOMContentLoaded', init);

console.log('✅ App module loaded');
