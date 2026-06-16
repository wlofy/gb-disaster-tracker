/**
 * GB DisasterScope — Chart.js Visualizations
 * Creates 5 interactive chart types for disaster analytics
 */

import {
    CATEGORIES, MONTH_ABBR, MONTH_NAMES, GB_RELEVANT_CATEGORIES,
    getCategoryConfig, groupEventsByMonth, groupEventsByCategory, getEventDate
} from './utils.js';

// ============================================================
// CHART.JS GLOBAL DEFAULTS
// ============================================================
function applyChartDefaults() {
    if (!window.Chart) return;
    Chart.defaults.color = '#94a3b8';
    Chart.defaults.borderColor = 'rgba(148, 163, 184, 0.08)';
    Chart.defaults.font.family = "'Inter', sans-serif";
    Chart.defaults.font.size = 12;
    Chart.defaults.plugins.legend.labels.usePointStyle = true;
    Chart.defaults.plugins.legend.labels.pointStyleWidth = 10;
    Chart.defaults.plugins.legend.labels.padding = 16;
    Chart.defaults.plugins.tooltip.backgroundColor = 'rgba(15, 23, 42, 0.95)';
    Chart.defaults.plugins.tooltip.titleColor = '#f1f5f9';
    Chart.defaults.plugins.tooltip.bodyColor = '#cbd5e1';
    Chart.defaults.plugins.tooltip.borderColor = 'rgba(148, 163, 184, 0.2)';
    Chart.defaults.plugins.tooltip.borderWidth = 1;
    Chart.defaults.plugins.tooltip.cornerRadius = 8;
    Chart.defaults.plugins.tooltip.padding = 12;
    Chart.defaults.animation.duration = 1200;
    Chart.defaults.animation.easing = 'easeOutQuart';
}

// Store chart instances for cleanup
const chartInstances = {};

function destroyChart(id) {
    if (chartInstances[id]) {
        chartInstances[id].destroy();
        delete chartInstances[id];
    }
}

// ============================================================
// 1. MONTHLY EVENT FREQUENCY — Area/Line Chart
// ============================================================
export function createFrequencyChart(canvasId, events) {
    applyChartDefaults();
    destroyChart(canvasId);
    const canvas = document.getElementById(canvasId);
    if (!canvas) return null;

    const monthlyGroups = groupEventsByMonth(events);
    const sortedKeys = Object.keys(monthlyGroups).sort();

    // Fill gaps in the timeline
    const labels = [];
    const data = [];
    if (sortedKeys.length > 0) {
        const start = new Date(sortedKeys[0] + '-01');
        const end = new Date(sortedKeys[sortedKeys.length - 1] + '-01');
        const current = new Date(start);
        while (current <= end) {
            const key = `${current.getFullYear()}-${String(current.getMonth() + 1).padStart(2, '0')}`;
            labels.push(MONTH_ABBR[current.getMonth()] + ' ' + current.getFullYear().toString().slice(-2));
            data.push(monthlyGroups[key]?.length || 0);
            current.setMonth(current.getMonth() + 1);
        }
    }

    // Limit to last 24 months for readability
    const displayLabels = labels.slice(-24);
    const displayData = data.slice(-24);

    const ctx = canvas.getContext('2d');
    const gradient = ctx.createLinearGradient(0, 0, 0, 300);
    gradient.addColorStop(0, 'rgba(6, 214, 160, 0.3)');
    gradient.addColorStop(1, 'rgba(6, 214, 160, 0.01)');

    chartInstances[canvasId] = new Chart(ctx, {
        type: 'line',
        data: {
            labels: displayLabels,
            datasets: [{
                label: 'Events',
                data: displayData,
                borderColor: '#06d6a0',
                backgroundColor: gradient,
                borderWidth: 2.5,
                fill: true,
                tension: 0.4,
                pointRadius: 3,
                pointBackgroundColor: '#06d6a0',
                pointBorderColor: '#0a0e1a',
                pointBorderWidth: 2,
                pointHoverRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
                legend: { display: false },
                title: {
                    display: true,
                    text: 'Monthly Event Frequency',
                    color: '#e2e8f0',
                    font: { size: 14, weight: '600' },
                    padding: { bottom: 16 }
                }
            },
            scales: {
                x: {
                    grid: { display: false },
                    ticks: { maxTicksLimit: 12, font: { size: 10 } }
                },
                y: {
                    beginAtZero: true,
                    grid: { color: 'rgba(148, 163, 184, 0.06)' },
                    ticks: { stepSize: 1 }
                }
            }
        }
    });

    return chartInstances[canvasId];
}

// ============================================================
// 2. CATEGORY BREAKDOWN — Doughnut Chart
// ============================================================
export function createCategoryChart(canvasId, events) {
    applyChartDefaults();
    destroyChart(canvasId);
    const canvas = document.getElementById(canvasId);
    if (!canvas) return null;

    const groups = groupEventsByCategory(events);
    const categoryIds = Object.keys(groups).sort((a, b) => groups[b].length - groups[a].length);
    const labels = categoryIds.map(id => getCategoryConfig(id).title);
    const data = categoryIds.map(id => groups[id].length);
    const colors = categoryIds.map(id => getCategoryConfig(id).color);

    chartInstances[canvasId] = new Chart(canvas.getContext('2d'), {
        type: 'doughnut',
        data: {
            labels,
            datasets: [{
                data,
                backgroundColor: colors.map(c => c + 'cc'),
                borderColor: colors,
                borderWidth: 2,
                hoverOffset: 8,
                spacing: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '65%',
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        font: { size: 11 },
                        padding: 12,
                        generateLabels: function(chart) {
                            const original = Chart.overrides.doughnut.plugins.legend.labels.generateLabels(chart);
                            return original.map((label, i) => {
                                const config = getCategoryConfig(categoryIds[i]);
                                label.text = `${config.icon} ${label.text} (${data[i]})`;
                                return label;
                            });
                        }
                    }
                },
                title: {
                    display: true,
                    text: 'Events by Category',
                    color: '#e2e8f0',
                    font: { size: 14, weight: '600' },
                    padding: { bottom: 8 }
                }
            }
        }
    });

    return chartInstances[canvasId];
}

// ============================================================
// 3. SEASONAL PATTERN — Radar Chart
// ============================================================
export function createSeasonalChart(canvasId, events) {
    applyChartDefaults();
    destroyChart(canvasId);
    const canvas = document.getElementById(canvasId);
    if (!canvas) return null;

    // Count events per month across all data
    const monthlyCounts = new Array(12).fill(0);
    events.forEach(event => {
        const dateStr = getEventDate(event);
        if (dateStr) {
            const month = new Date(dateStr).getMonth();
            monthlyCounts[month]++;
        }
    });

    // Normalize to 0-1 for radar
    const maxCount = Math.max(...monthlyCounts, 1);
    const normalized = monthlyCounts.map(c => c / maxCount);

    chartInstances[canvasId] = new Chart(canvas.getContext('2d'), {
        type: 'radar',
        data: {
            labels: MONTH_ABBR,
            datasets: [{
                label: 'Event Density',
                data: normalized,
                borderColor: '#8b5cf6',
                backgroundColor: 'rgba(139, 92, 246, 0.15)',
                borderWidth: 2.5,
                pointBackgroundColor: '#8b5cf6',
                pointBorderColor: '#0a0e1a',
                pointBorderWidth: 2,
                pointRadius: 4,
                pointHoverRadius: 7
            }, {
                label: 'Baseline Risk',
                data: MONTH_ABBR.map((_, i) => {
                    let avg = 0, count = 0;
                    for (const cat of GB_RELEVANT_CATEGORIES) {
                        const baselines = {
                            floods:      [0.05, 0.05, 0.10, 0.20, 0.35, 0.65, 0.90, 1.00, 0.80, 0.40, 0.15, 0.05],
                            landslides:  [0.10, 0.10, 0.15, 0.25, 0.40, 0.70, 0.85, 0.95, 0.75, 0.35, 0.15, 0.10],
                            snow:        [0.90, 0.85, 0.70, 0.40, 0.15, 0.00, 0.00, 0.00, 0.05, 0.20, 0.55, 0.80],
                            earthquakes: [0.50, 0.50, 0.50, 0.50, 0.50, 0.50, 0.50, 0.50, 0.50, 0.50, 0.50, 0.50],
                            severeStorms:[0.15, 0.15, 0.25, 0.35, 0.40, 0.55, 0.70, 0.80, 0.60, 0.35, 0.20, 0.15],
                            wildfires:   [0.05, 0.05, 0.10, 0.20, 0.40, 0.70, 0.85, 0.80, 0.55, 0.25, 0.10, 0.05],
                            drought:     [0.20, 0.15, 0.15, 0.25, 0.40, 0.50, 0.45, 0.35, 0.30, 0.35, 0.30, 0.25]
                        };
                        if (baselines[cat]) { avg += baselines[cat][i]; count++; }
                    }
                    return count > 0 ? avg / count : 0;
                }),
                borderColor: '#ffd166',
                backgroundColor: 'rgba(255, 209, 102, 0.08)',
                borderWidth: 1.5,
                borderDash: [5, 5],
                pointBackgroundColor: '#ffd166',
                pointRadius: 3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'bottom' },
                title: {
                    display: true,
                    text: 'Seasonal Risk Pattern',
                    color: '#e2e8f0',
                    font: { size: 14, weight: '600' },
                    padding: { bottom: 8 }
                }
            },
            scales: {
                r: {
                    beginAtZero: true,
                    max: 1,
                    grid: { color: 'rgba(148, 163, 184, 0.1)' },
                    angleLines: { color: 'rgba(148, 163, 184, 0.1)' },
                    pointLabels: { font: { size: 11 }, color: '#94a3b8' },
                    ticks: { display: false }
                }
            }
        }
    });

    return chartInstances[canvasId];
}

// ============================================================
// 4. MAGNITUDE DISTRIBUTION — Bar Chart
// ============================================================
export function createMagnitudeChart(canvasId, events) {
    applyChartDefaults();
    destroyChart(canvasId);
    const canvas = document.getElementById(canvasId);
    if (!canvas) return null;

    // Group events by category and show count + avg magnitude
    const groups = groupEventsByCategory(events);
    const categoryIds = Object.keys(groups)
        .filter(id => GB_RELEVANT_CATEGORIES.includes(id))
        .sort((a, b) => groups[b].length - groups[a].length)
        .slice(0, 8);

    const labels = categoryIds.map(id => getCategoryConfig(id).icon + ' ' + getCategoryConfig(id).title);
    const data = categoryIds.map(id => groups[id].length);
    const colors = categoryIds.map(id => getCategoryConfig(id).color);

    chartInstances[canvasId] = new Chart(canvas.getContext('2d'), {
        type: 'bar',
        data: {
            labels,
            datasets: [{
                label: 'Event Count',
                data,
                backgroundColor: colors.map(c => c + '99'),
                borderColor: colors,
                borderWidth: 1.5,
                borderRadius: 6,
                borderSkipped: false,
                barPercentage: 0.7
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            indexAxis: 'y',
            plugins: {
                legend: { display: false },
                title: {
                    display: true,
                    text: 'Events by Disaster Type',
                    color: '#e2e8f0',
                    font: { size: 14, weight: '600' },
                    padding: { bottom: 16 }
                }
            },
            scales: {
                x: {
                    beginAtZero: true,
                    grid: { color: 'rgba(148, 163, 184, 0.06)' },
                    ticks: { stepSize: 1 }
                },
                y: {
                    grid: { display: false },
                    ticks: { font: { size: 11 } }
                }
            }
        }
    });

    return chartInstances[canvasId];
}

// ============================================================
// 5. YEAR-OVER-YEAR COMPARISON — Grouped Bar Chart
// ============================================================
export function createYearlyChart(canvasId, events) {
    applyChartDefaults();
    destroyChart(canvasId);
    const canvas = document.getElementById(canvasId);
    if (!canvas) return null;

    // Group events by year
    const yearlyData = {};
    events.forEach(event => {
        const dateStr = getEventDate(event);
        if (!dateStr) return;
        const year = new Date(dateStr).getFullYear();
        if (!yearlyData[year]) yearlyData[year] = { total: 0, categories: {} };
        yearlyData[year].total++;
        const cats = event.categories || [];
        cats.forEach(cat => {
            yearlyData[year].categories[cat.id] = (yearlyData[year].categories[cat.id] || 0) + 1;
        });
    });

    const years = Object.keys(yearlyData).sort();
    const topCategories = ['floods', 'landslides', 'earthquakes', 'severeStorms', 'wildfires', 'snow'];
    const datasets = topCategories.map(catId => {
        const config = getCategoryConfig(catId);
        return {
            label: config.icon + ' ' + config.title,
            data: years.map(y => yearlyData[y]?.categories[catId] || 0),
            backgroundColor: config.color + '99',
            borderColor: config.color,
            borderWidth: 1.5,
            borderRadius: 4,
            borderSkipped: false
        };
    });

    chartInstances[canvasId] = new Chart(canvas.getContext('2d'), {
        type: 'bar',
        data: { labels: years, datasets },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { font: { size: 10 }, padding: 10 }
                },
                title: {
                    display: true,
                    text: 'Year-over-Year Comparison',
                    color: '#e2e8f0',
                    font: { size: 14, weight: '600' },
                    padding: { bottom: 16 }
                }
            },
            scales: {
                x: {
                    stacked: true,
                    grid: { display: false }
                },
                y: {
                    stacked: true,
                    beginAtZero: true,
                    grid: { color: 'rgba(148, 163, 184, 0.06)' },
                    ticks: { stepSize: 1 }
                }
            }
        }
    });

    return chartInstances[canvasId];
}

// ============================================================
// MASTER: Create all charts
// ============================================================
export function createAllCharts(events) {
    console.log('📊 Creating all charts with', events.length, 'events');
    return {
        frequency: createFrequencyChart('chart-frequency', events),
        category: createCategoryChart('chart-category', events),
        seasonal: createSeasonalChart('chart-seasonal', events),
        magnitude: createMagnitudeChart('chart-magnitude', events),
        yearly: createYearlyChart('chart-yearly', events)
    };
}

/**
 * Resize all charts (call on window resize)
 */
export function resizeAllCharts() {
    Object.values(chartInstances).forEach(chart => {
        if (chart) chart.resize();
    });
}

console.log('✅ Charts module loaded');
