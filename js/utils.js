/**
 * GB DisasterScope — Utilities & Constants
 * Foundation module for the entire application
 */

// ============================================================
// GEOGRAPHIC CONSTANTS — Gilgit Baltistan
// ============================================================
export const GB_CENTER = { lat: 35.8, lng: 75.5 };
export const GB_ZOOM = 7;

// Tight bounding box for Gilgit Baltistan
export const GB_BBOX = {
    minLon: 73.0,
    maxLat: 37.5,
    maxLon: 77.5,
    minLat: 34.0
};

// Extended bbox for broader regional search (catches more events)
export const GB_BBOX_EXTENDED = {
    minLon: 71.0,
    maxLat: 38.5,
    maxLon: 78.5,
    minLat: 33.0
};

// EONET bbox query format: min_lon, max_lat, max_lon, min_lat
export const GB_BBOX_QUERY = `${GB_BBOX_EXTENDED.minLon},${GB_BBOX_EXTENDED.maxLat},${GB_BBOX_EXTENDED.maxLon},${GB_BBOX_EXTENDED.minLat}`;

// Gilgit Baltistan rough boundary polygon for overlay
export const GB_BOUNDARY = [
    [36.85, 73.30], [37.10, 74.00], [37.05, 74.80],
    [36.95, 75.50], [37.09, 75.95], [37.20, 76.20],
    [37.10, 76.80], [36.80, 77.00], [36.20, 77.10],
    [35.80, 77.00], [35.40, 77.10], [35.10, 76.80],
    [34.80, 76.50], [34.60, 76.00], [34.70, 75.50],
    [34.90, 75.00], [35.10, 74.50], [35.30, 74.10],
    [35.50, 73.70], [35.80, 73.30], [36.20, 73.10],
    [36.50, 73.15], [36.85, 73.30]
];

// ============================================================
// EONET API CONFIGURATION
// ============================================================
export const EONET_BASE = 'https://eonet.gsfc.nasa.gov/api/v3';
export const EONET_ENDPOINTS = {
    events: `${EONET_BASE}/events`,
    eventsGeoJSON: `${EONET_BASE}/events/geojson`,
    categories: `${EONET_BASE}/categories`,
    sources: `${EONET_BASE}/sources`,
    layers: `${EONET_BASE}/layers`,
    magnitudes: `${EONET_BASE}/magnitudes`
};

// Refresh interval in milliseconds (15 minutes)
export const REFRESH_INTERVAL = 15 * 60 * 1000;

// ============================================================
// CATEGORY CONFIGURATION
// ============================================================
export const CATEGORIES = {
    drought: {
        id: 'drought',
        title: 'Drought',
        icon: '☀️',
        color: '#f59e0b',
        colorRgb: '245, 158, 11',
        gradient: 'linear-gradient(135deg, #f59e0b, #d97706)',
        severity: 'high'
    },
    dustHaze: {
        id: 'dustHaze',
        title: 'Dust & Haze',
        icon: '🌫️',
        color: '#a78bfa',
        colorRgb: '167, 139, 250',
        gradient: 'linear-gradient(135deg, #a78bfa, #7c3aed)',
        severity: 'medium'
    },
    earthquakes: {
        id: 'earthquakes',
        title: 'Earthquakes',
        icon: '🌍',
        color: '#ef4444',
        colorRgb: '239, 68, 68',
        gradient: 'linear-gradient(135deg, #ef4444, #b91c1c)',
        severity: 'critical'
    },
    floods: {
        id: 'floods',
        title: 'Floods',
        icon: '🌊',
        color: '#3b82f6',
        colorRgb: '59, 130, 246',
        gradient: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
        severity: 'critical'
    },
    landslides: {
        id: 'landslides',
        title: 'Landslides',
        icon: '⛰️',
        color: '#78716c',
        colorRgb: '120, 113, 108',
        gradient: 'linear-gradient(135deg, #78716c, #44403c)',
        severity: 'high'
    },
    manmade: {
        id: 'manmade',
        title: 'Manmade',
        icon: '🏭',
        color: '#6b7280',
        colorRgb: '107, 114, 128',
        gradient: 'linear-gradient(135deg, #6b7280, #4b5563)',
        severity: 'medium'
    },
    seaLakeIce: {
        id: 'seaLakeIce',
        title: 'Sea & Lake Ice',
        icon: '🧊',
        color: '#67e8f9',
        colorRgb: '103, 232, 249',
        gradient: 'linear-gradient(135deg, #67e8f9, #22d3ee)',
        severity: 'low'
    },
    severeStorms: {
        id: 'severeStorms',
        title: 'Severe Storms',
        icon: '🌪️',
        color: '#8b5cf6',
        colorRgb: '139, 92, 246',
        gradient: 'linear-gradient(135deg, #8b5cf6, #6d28d9)',
        severity: 'critical'
    },
    snow: {
        id: 'snow',
        title: 'Snow',
        icon: '❄️',
        color: '#e0f2fe',
        colorRgb: '224, 242, 254',
        gradient: 'linear-gradient(135deg, #e0f2fe, #bae6fd)',
        severity: 'medium'
    },
    tempExtremes: {
        id: 'tempExtremes',
        title: 'Temperature Extremes',
        icon: '🌡️',
        color: '#fb923c',
        colorRgb: '251, 146, 60',
        gradient: 'linear-gradient(135deg, #fb923c, #ea580c)',
        severity: 'high'
    },
    volcanoes: {
        id: 'volcanoes',
        title: 'Volcanoes',
        icon: '🌋',
        color: '#dc2626',
        colorRgb: '220, 38, 38',
        gradient: 'linear-gradient(135deg, #dc2626, #991b1b)',
        severity: 'critical'
    },
    waterColor: {
        id: 'waterColor',
        title: 'Water Color',
        icon: '💧',
        color: '#06b6d4',
        colorRgb: '6, 182, 212',
        gradient: 'linear-gradient(135deg, #06b6d4, #0891b2)',
        severity: 'low'
    },
    wildfires: {
        id: 'wildfires',
        title: 'Wildfires',
        icon: '🔥',
        color: '#f97316',
        colorRgb: '249, 115, 22',
        gradient: 'linear-gradient(135deg, #f97316, #c2410c)',
        severity: 'critical'
    }
};

// Categories most relevant to Gilgit Baltistan
export const GB_RELEVANT_CATEGORIES = [
    'floods', 'landslides', 'earthquakes', 'snow',
    'severeStorms', 'wildfires', 'drought', 'volcanoes'
];

// ============================================================
// RISK LEVELS
// ============================================================
export const RISK_LEVELS = {
    low: { label: 'Low', color: '#22c55e', min: 0, max: 25 },
    moderate: { label: 'Moderate', color: '#eab308', min: 25, max: 50 },
    high: { label: 'High', color: '#f97316', min: 50, max: 75 },
    critical: { label: 'Critical', color: '#ef4444', min: 75, max: 100 }
};

// ============================================================
// SEASONAL PATTERNS — Known GB disaster profiles
// ============================================================
export const GB_SEASONAL_BASELINES = {
    // Month index 0-11 → relative risk factor (0-1)
    floods:      [0.05, 0.05, 0.10, 0.20, 0.35, 0.65, 0.90, 1.00, 0.80, 0.40, 0.15, 0.05],
    landslides:  [0.10, 0.10, 0.15, 0.25, 0.40, 0.70, 0.85, 0.95, 0.75, 0.35, 0.15, 0.10],
    snow:        [0.90, 0.85, 0.70, 0.40, 0.15, 0.00, 0.00, 0.00, 0.05, 0.20, 0.55, 0.80],
    earthquakes: [0.50, 0.50, 0.50, 0.50, 0.50, 0.50, 0.50, 0.50, 0.50, 0.50, 0.50, 0.50],
    severeStorms:[0.15, 0.15, 0.25, 0.35, 0.40, 0.55, 0.70, 0.80, 0.60, 0.35, 0.20, 0.15],
    wildfires:   [0.05, 0.05, 0.10, 0.20, 0.40, 0.70, 0.85, 0.80, 0.55, 0.25, 0.10, 0.05],
    drought:     [0.20, 0.15, 0.15, 0.25, 0.40, 0.50, 0.45, 0.35, 0.30, 0.35, 0.30, 0.25]
};

// ============================================================
// MONTH & SEASON NAMES
// ============================================================
export const MONTH_NAMES = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
];
export const MONTH_ABBR = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const SEASONS = {
    winter: { months: [11, 0, 1], label: 'Winter', icon: '❄️' },
    spring: { months: [2, 3, 4], label: 'Spring', icon: '🌸' },
    summer: { months: [5, 6, 7], label: 'Summer', icon: '☀️' },
    autumn: { months: [8, 9, 10], label: 'Autumn', icon: '🍂' }
};

// ============================================================
// UTILITY FUNCTIONS
// ============================================================

/**
 * Get the category config object for a given category id
 */
export function getCategoryConfig(categoryId) {
    return CATEGORIES[categoryId] || {
        id: categoryId,
        title: categoryId,
        icon: '📍',
        color: '#9ca3af',
        colorRgb: '156, 163, 175',
        gradient: 'linear-gradient(135deg, #9ca3af, #6b7280)',
        severity: 'low'
    };
}

/**
 * Format a date string to a readable format
 */
export function formatDate(dateStr, options = {}) {
    const date = new Date(dateStr);
    const defaults = { year: 'numeric', month: 'short', day: 'numeric' };
    return date.toLocaleDateString('en-US', { ...defaults, ...options });
}

/**
 * Format a date to relative time (e.g., "2 hours ago")
 */
export function timeAgo(dateStr) {
    const now = new Date();
    const date = new Date(dateStr);
    const diffMs = now - date;
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHr = Math.floor(diffMin / 60);
    const diffDays = Math.floor(diffHr / 24);
    const diffWeeks = Math.floor(diffDays / 7);
    const diffMonths = Math.floor(diffDays / 30);

    if (diffSec < 60) return 'Just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffHr < 24) return `${diffHr}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    if (diffWeeks < 5) return `${diffWeeks}w ago`;
    return `${diffMonths}mo ago`;
}

/**
 * Calculate distance between two lat/lng points in km (Haversine)
 */
export function haversineDistance(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) ** 2 +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Check if a point falls within the GB bounding box
 */
export function isInGBRegion(lat, lon, extended = false) {
    const box = extended ? GB_BBOX_EXTENDED : GB_BBOX;
    return lat >= box.minLat && lat <= box.maxLat &&
           lon >= box.minLon && lon <= box.maxLon;
}

/**
 * Calculate composite risk score (0-100)
 */
export function calculateRiskScore(activeEvents, recentEventCount, currentMonth) {
    // Base seasonal risk
    let seasonalRisk = 0;
    let count = 0;
    for (const cat of GB_RELEVANT_CATEGORIES) {
        if (GB_SEASONAL_BASELINES[cat]) {
            seasonalRisk += GB_SEASONAL_BASELINES[cat][currentMonth];
            count++;
        }
    }
    seasonalRisk = (seasonalRisk / count) * 40; // Max 40 from seasonal

    // Active events contribution (max 35)
    const activeContribution = Math.min(activeEvents * 7, 35);

    // Recent frequency contribution (max 25)
    const freqContribution = Math.min(recentEventCount * 2.5, 25);

    return Math.min(Math.round(seasonalRisk + activeContribution + freqContribution), 100);
}

/**
 * Get risk level from score
 */
export function getRiskLevel(score) {
    if (score >= 75) return RISK_LEVELS.critical;
    if (score >= 50) return RISK_LEVELS.high;
    if (score >= 25) return RISK_LEVELS.moderate;
    return RISK_LEVELS.low;
}

/**
 * Get current season
 */
export function getCurrentSeason() {
    const month = new Date().getMonth();
    for (const [key, season] of Object.entries(SEASONS)) {
        if (season.months.includes(month)) return { key, ...season };
    }
    return { key: 'summer', ...SEASONS.summer };
}

/**
 * Animate a counter from start to end value
 */
export function animateCounter(element, endValue, duration = 1500, prefix = '', suffix = '') {
    const startValue = parseInt(element.textContent) || 0;
    const startTime = performance.now();

    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
        const current = Math.round(startValue + (endValue - startValue) * eased);
        element.textContent = `${prefix}${current}${suffix}`;
        if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
}

/**
 * Debounce function
 */
export function debounce(fn, delay = 300) {
    let timeout;
    return (...args) => {
        clearTimeout(timeout);
        timeout = setTimeout(() => fn(...args), delay);
    };
}

/**
 * Generate a unique ID
 */
export function uid() {
    return Math.random().toString(36).substring(2, 9);
}

/**
 * Sleep/delay utility
 */
export function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Group events by month for charting
 */
export function groupEventsByMonth(events) {
    const groups = {};
    events.forEach(event => {
        const dates = event.geometry?.map(g => g.date) || [];
        const firstDate = dates[0] ? new Date(dates[0]) : null;
        if (!firstDate) return;
        const key = `${firstDate.getFullYear()}-${String(firstDate.getMonth() + 1).padStart(2, '0')}`;
        if (!groups[key]) groups[key] = [];
        groups[key].push(event);
    });
    return groups;
}

/**
 * Group events by category
 */
export function groupEventsByCategory(events) {
    const groups = {};
    events.forEach(event => {
        const cats = event.categories || [];
        cats.forEach(cat => {
            const id = cat.id;
            if (!groups[id]) groups[id] = [];
            groups[id].push(event);
        });
    });
    return groups;
}

/**
 * Extract the primary geometry coordinates from an event
 */
export function getEventCoordinates(event) {
    if (!event.geometry || event.geometry.length === 0) return null;
    const geo = event.geometry[event.geometry.length - 1]; // Most recent
    if (geo.type === 'Point') {
        return { lat: geo.coordinates[1], lng: geo.coordinates[0] };
    }
    if (geo.type === 'Polygon') {
        // Return centroid
        const coords = geo.coordinates[0];
        const lat = coords.reduce((s, c) => s + c[1], 0) / coords.length;
        const lng = coords.reduce((s, c) => s + c[0], 0) / coords.length;
        return { lat, lng };
    }
    return null;
}

/**
 * Extract the most recent date from an event
 */
export function getEventDate(event) {
    if (!event.geometry || event.geometry.length === 0) return null;
    return event.geometry[event.geometry.length - 1].date;
}

/**
 * Extract magnitude info from an event
 */
export function getEventMagnitude(event) {
    if (!event.geometry || event.geometry.length === 0) return null;
    const geo = event.geometry[event.geometry.length - 1];
    if (geo.magnitudeValue != null) {
        return {
            value: geo.magnitudeValue,
            unit: geo.magnitudeUnit || '',
            description: geo.magnitudeDescription || ''
        };
    }
    return null;
}

/**
 * Create a skeleton loading element
 */
export function createSkeleton(width = '100%', height = '20px') {
    const el = document.createElement('div');
    el.className = 'skeleton';
    el.style.width = width;
    el.style.height = height;
    return el;
}

console.log('✅ Utils module loaded');
