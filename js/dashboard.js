/**
 * GB DisasterScope — Dashboard Controller
 * Manages UI updates, event list rendering, tab switching, and stat displays
 */

import {
    CATEGORIES, getCategoryConfig, formatDate, timeAgo, animateCounter,
    getEventCoordinates, getEventDate, getEventMagnitude, getRiskLevel,
    calculateRiskScore, getCurrentSeason, GB_RELEVANT_CATEGORIES, MONTH_NAMES
} from './utils.js';

// ============================================================
// STATE
// ============================================================
let currentView = 'map';
let currentFilter = 'all';
let onEventClick = null; // Callback for when user clicks an event in the list

// ============================================================
// INITIALIZATION
// ============================================================
export function initDashboard(eventClickCallback) {
    onEventClick = eventClickCallback;
    setupTabNavigation();
    setupFilterButtons();
    updateClock();
    setInterval(updateClock, 60000);
    console.log('✅ Dashboard initialized');
}

// ============================================================
// TAB NAVIGATION
// ============================================================
function setupTabNavigation() {
    const tabs = document.querySelectorAll('[data-tab]');
    tabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
            e.preventDefault();
            const targetView = tab.dataset.tab;
            switchView(targetView);
        });
    });
}

export function switchView(view) {
    currentView = view;

    // Update tab active states
    document.querySelectorAll('[data-tab]').forEach(tab => {
        tab.classList.toggle('active', tab.dataset.tab === view);
    });

    // Show/hide panels
    document.querySelectorAll('[data-panel]').forEach(panel => {
        const isTarget = panel.dataset.panel === view;
        panel.classList.toggle('panel-active', isTarget);
        panel.classList.toggle('panel-hidden', !isTarget);
    });
}

// ============================================================
// FILTER BUTTONS
// ============================================================
function setupFilterButtons() {
    const container = document.getElementById('category-filters');
    if (!container) return;

    // Create filter buttons for relevant categories
    const allBtn = document.createElement('button');
    allBtn.className = 'filter-btn active';
    allBtn.textContent = '🌐 All';
    allBtn.dataset.category = 'all';
    allBtn.addEventListener('click', () => setFilter('all'));
    container.appendChild(allBtn);

    GB_RELEVANT_CATEGORIES.forEach(catId => {
        const config = getCategoryConfig(catId);
        const btn = document.createElement('button');
        btn.className = 'filter-btn';
        btn.textContent = `${config.icon} ${config.title}`;
        btn.dataset.category = catId;
        btn.style.setProperty('--filter-color', config.color);
        btn.addEventListener('click', () => setFilter(catId));
        container.appendChild(btn);
    });
}

function setFilter(category) {
    currentFilter = category;
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.category === category);
    });
    // Re-render with filter (trigger via custom event)
    window.dispatchEvent(new CustomEvent('filter-changed', { detail: { category } }));
}

export function getActiveFilter() {
    return currentFilter;
}

// ============================================================
// STATS BAR UPDATES
// ============================================================
export function updateStats(data) {
    const { activeEvents, allEvents, riskScore } = data;

    // Active events count
    const activeEl = document.getElementById('stat-active');
    if (activeEl) animateCounter(activeEl, activeEvents.length);

    // Total tracked
    const totalEl = document.getElementById('stat-total');
    if (totalEl) animateCounter(totalEl, allEvents.length);

    // Risk score
    const riskEl = document.getElementById('stat-risk');
    if (riskEl) {
        const score = riskScore || calculateRiskScore(
            activeEvents.length,
            allEvents.filter(e => {
                const d = getEventDate(e);
                return d && (Date.now() - new Date(d).getTime()) < 30 * 24 * 3600 * 1000;
            }).length,
            new Date().getMonth()
        );
        animateCounter(riskEl, score);

        // Update risk badge color
        const riskBadge = document.getElementById('risk-badge');
        if (riskBadge) {
            const level = getRiskLevel(score);
            riskBadge.style.background = level.color;
            riskBadge.textContent = level.label;
        }
    }

    // Season info
    const seasonEl = document.getElementById('stat-season');
    if (seasonEl) {
        const season = getCurrentSeason();
        seasonEl.textContent = `${season.icon} ${season.label}`;
    }

    // Last updated
    updateLastFetched();
}

function updateLastFetched() {
    const el = document.getElementById('last-updated');
    if (el) {
        el.textContent = `Updated: ${new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;
    }
}

function updateClock() {
    const el = document.getElementById('current-time');
    if (el) {
        el.textContent = new Date().toLocaleTimeString('en-US', {
            hour: '2-digit', minute: '2-digit', hour12: true
        });
    }
}

// ============================================================
// EVENT LIST RENDERING
// ============================================================
export function renderEventList(events, containerId = 'event-list') {
    const container = document.getElementById(containerId);
    if (!container) return;

    // Apply category filter
    let filtered = events;
    if (currentFilter !== 'all') {
        filtered = events.filter(e =>
            e.categories?.some(c => c.id === currentFilter)
        );
    }

    if (filtered.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">🛰️</div>
                <h3>No Events Found</h3>
                <p>No natural events detected in the Gilgit Baltistan region${currentFilter !== 'all' ? ` for category "${getCategoryConfig(currentFilter).title}"` : ''}.</p>
                <p class="empty-hint">Try adjusting filters or check back later.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = filtered.map((event, index) => {
        const cat = event.categories?.[0] || { id: 'unknown', title: 'Unknown' };
        const config = getCategoryConfig(cat.id);
        const coords = getEventCoordinates(event);
        const dateStr = getEventDate(event);
        const magnitude = getEventMagnitude(event);
        const isOpen = !event.closed;

        return `
            <div class="event-card ${isOpen ? 'event-active' : 'event-closed'}"
                 data-event-id="${event.id}"
                 style="--card-color: ${config.color}; animation-delay: ${index * 0.05}s">
                <div class="event-card-header">
                    <span class="event-icon" style="background: ${config.color}20; border-color: ${config.color}40">
                        ${config.icon}
                    </span>
                    <div class="event-info">
                        <h4 class="event-title">${event.title}</h4>
                        <span class="event-category" style="color: ${config.color}">${config.title}</span>
                    </div>
                    <span class="event-status ${isOpen ? 'status-open' : 'status-closed'}">
                        ${isOpen ? '● LIVE' : '● Closed'}
                    </span>
                </div>
                <div class="event-card-body">
                    <div class="event-meta">
                        <span class="meta-item">📅 ${dateStr ? formatDate(dateStr) : 'Unknown'}</span>
                        <span class="meta-item">⏱️ ${dateStr ? timeAgo(dateStr) : ''}</span>
                    </div>
                    ${magnitude ? `
                        <div class="event-magnitude">
                            <span class="mag-label">Magnitude:</span>
                            <span class="mag-value">${magnitude.value} ${magnitude.unit}</span>
                        </div>
                    ` : ''}
                    ${coords ? `
                        <div class="event-coords">
                            📍 ${coords.lat.toFixed(3)}°N, ${coords.lng.toFixed(3)}°E
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
    }).join('');

    // Add click handlers
    container.querySelectorAll('.event-card').forEach(card => {
        card.addEventListener('click', () => {
            const eventId = card.dataset.eventId;
            const event = events.find(e => e.id === eventId);
            if (event && onEventClick) onEventClick(event);

            // Highlight selected card
            container.querySelectorAll('.event-card').forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');
        });
    });
}

// ============================================================
// PREDICTIONS PANEL
// ============================================================
export function renderPredictions(mlResults) {
    const container = document.getElementById('predictions-content');
    if (!container || !mlResults) return;

    const { overallRiskScore, riskLevel, categoryRisks, monthlyPredictions, modelAccuracy } = mlResults;

    container.innerHTML = `
        <div class="prediction-grid">
            <!-- Overall Risk Gauge -->
            <div class="prediction-card risk-gauge-card">
                <h3>Overall Risk Assessment</h3>
                <div class="risk-gauge">
                    <svg viewBox="0 0 200 120" class="gauge-svg">
                        <defs>
                            <linearGradient id="gaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                                <stop offset="0%" style="stop-color:#22c55e"/>
                                <stop offset="33%" style="stop-color:#eab308"/>
                                <stop offset="66%" style="stop-color:#f97316"/>
                                <stop offset="100%" style="stop-color:#ef4444"/>
                            </linearGradient>
                        </defs>
                        <path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke="rgba(148,163,184,0.1)" stroke-width="12" stroke-linecap="round"/>
                        <path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke="url(#gaugeGrad)" stroke-width="12" stroke-linecap="round"
                              stroke-dasharray="${(overallRiskScore / 100) * 251.2} 251.2" class="gauge-fill"/>
                        <text x="100" y="85" text-anchor="middle" fill="${riskLevel.color}" font-size="32" font-weight="700" font-family="JetBrains Mono">${overallRiskScore}</text>
                        <text x="100" y="105" text-anchor="middle" fill="#94a3b8" font-size="12" font-family="Inter">${riskLevel.label} Risk</text>
                    </svg>
                </div>
                <div class="gauge-labels">
                    <span style="color:#22c55e">Low</span>
                    <span style="color:#eab308">Moderate</span>
                    <span style="color:#f97316">High</span>
                    <span style="color:#ef4444">Critical</span>
                </div>
            </div>

            <!-- Category Risks -->
            <div class="prediction-card">
                <h3>Disaster Probability by Type</h3>
                <div class="risk-bars">
                    ${(categoryRisks || []).slice(0, 6).map(cr => {
                        const config = cr.config || getCategoryConfig(cr.category);
                        const pct = Math.round(cr.risk * 100);
                        return `
                            <div class="risk-bar-item">
                                <div class="risk-bar-label">
                                    <span>${config.icon} ${config.title}</span>
                                    <span class="risk-bar-pct" style="color:${config.color}">${pct}%</span>
                                </div>
                                <div class="risk-bar-track">
                                    <div class="risk-bar-fill" style="width:${pct}%; background:${config.color}" data-width="${pct}"></div>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>

            <!-- Monthly Forecast -->
            <div class="prediction-card">
                <h3>6-Month Event Forecast</h3>
                <div class="forecast-grid">
                    ${(monthlyPredictions || []).map(mp => {
                        const count = Math.round(mp.predictedCount * 10) / 10;
                        const intensity = Math.min(count / 5, 1);
                        const barColor = intensity > 0.6 ? '#ef4444' : intensity > 0.3 ? '#f97316' : '#06d6a0';
                        return `
                            <div class="forecast-item">
                                <div class="forecast-month">${mp.month}</div>
                                <div class="forecast-bar-container">
                                    <div class="forecast-bar" style="height:${Math.max(intensity * 100, 8)}%; background:${barColor}"></div>
                                </div>
                                <div class="forecast-count">${count}</div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>

            <!-- Model Info -->
            <div class="prediction-card model-info-card">
                <h3>Model Information</h3>
                <div class="model-stats">
                    <div class="model-stat">
                        <span class="model-stat-label">Training Samples</span>
                        <span class="model-stat-value">${mlResults.trainingSamples || 'N/A'}</span>
                    </div>
                    <div class="model-stat">
                        <span class="model-stat-label">Time Series Fit</span>
                        <span class="model-stat-value">${modelAccuracy?.timeSeries ? (modelAccuracy.timeSeries * 100).toFixed(0) + '%' : 'N/A'}</span>
                    </div>
                    <div class="model-stat">
                        <span class="model-stat-label">Category Model Fit</span>
                        <span class="model-stat-value">${modelAccuracy?.categoryRisk ? (modelAccuracy.categoryRisk * 100).toFixed(0) + '%' : 'N/A'}</span>
                    </div>
                </div>
                <div class="model-disclaimer">
                    <p>⚠️ Predictions are generated by lightweight browser-based ML models trained on EONET historical data and regional baselines. 
                    They should be used for informational purposes only and not as official disaster forecasts.</p>
                </div>
            </div>
        </div>
    `;

    // Animate risk bars
    setTimeout(() => {
        container.querySelectorAll('.risk-bar-fill').forEach(bar => {
            bar.style.width = bar.dataset.width + '%';
        });
    }, 300);
}

// ============================================================
// SEASONAL INSIGHT PANEL
// ============================================================
export function renderSeasonalInsight(insight) {
    const container = document.getElementById('seasonal-insight');
    if (!container || !insight) return;

    container.innerHTML = `
        <div class="insight-card">
            <div class="insight-header">
                <span class="insight-season-icon">${insight.season === 'Winter' ? '❄️' : insight.season === 'Summer' ? '☀️' : insight.season === 'Spring' ? '🌸' : '🍂'}</span>
                <h3>${insight.season} Season Analysis</h3>
            </div>
            <div class="insight-risks">
                <h4>Dominant Risks</h4>
                <div class="insight-risk-tags">
                    ${insight.dominantRisks.map(r => {
                        const config = getCategoryConfig(r);
                        return `<span class="risk-tag" style="background:${config.color}20; color:${config.color}; border-color:${config.color}40">${config.icon} ${config.title}</span>`;
                    }).join('')}
                </div>
            </div>
            <div class="insight-factors">
                <h4>Risk Factors</h4>
                <ul>
                    ${insight.riskFactors.map(f => `<li>${f}</li>`).join('')}
                </ul>
            </div>
            <div class="insight-note">
                <p>📝 ${insight.historicalNote}</p>
            </div>
        </div>
    `;
}

// ============================================================
// LOADING STATES
// ============================================================
export function showLoading(message = 'Loading data from NASA EONET...') {
    const overlay = document.getElementById('loading-overlay');
    if (overlay) {
        overlay.querySelector('.loading-text').textContent = message;
        overlay.classList.add('visible');
    }
}

export function hideLoading() {
    const overlay = document.getElementById('loading-overlay');
    if (overlay) {
        overlay.classList.remove('visible');
    }
}

export function showMLProgress(message) {
    const el = document.getElementById('ml-status');
    if (el) {
        el.textContent = message;
        el.classList.add('visible');
    }
}

export function hideMLProgress() {
    const el = document.getElementById('ml-status');
    if (el) {
        el.classList.remove('visible');
    }
}

// ============================================================
// ERROR HANDLING
// ============================================================
export function showError(message) {
    const container = document.getElementById('error-banner');
    if (!container) return;
    container.innerHTML = `
        <div class="error-content">
            <span>⚠️ ${message}</span>
            <button onclick="this.parentElement.parentElement.classList.remove('visible')" class="error-dismiss">✕</button>
        </div>
    `;
    container.classList.add('visible');
    setTimeout(() => container.classList.remove('visible'), 10000);
}

console.log('✅ Dashboard module loaded');
