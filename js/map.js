/**
 * map.js — Leaflet Interactive Map Module
 * GB DisasterScope: Natural Disaster Tracker for Gilgit-Baltistan, Pakistan
 *
 * Manages map initialization, event markers with rich popups,
 * GB boundary polygon overlay, fly-to navigation, and heat indicators.
 * Leaflet (L) is expected to be available globally via CDN.
 */

import {
  GB_CENTER,
  GB_ZOOM,
  GB_BOUNDARY,
  CATEGORIES,
  getCategoryConfig,
  getEventCoordinates,
  getEventDate,
  getEventMagnitude,
  formatDate,
  timeAgo
} from './utils.js';

// ---------------------------------------------------------------------------
// Module-level state — layer groups persisted across calls
// ---------------------------------------------------------------------------

/** @type {L.LayerGroup|null} Layer group holding all event markers */
let markerLayer = null;

/** @type {L.LayerGroup|null} Layer group holding heat-effect circle markers */
let heatLayer = null;

/** @type {L.Polygon|null} The semi-transparent GB boundary polygon */
let gbBoundaryLayer = null;

// ---------------------------------------------------------------------------
// 1. Map Initialization
// ---------------------------------------------------------------------------

/**
 * Create and return a Leaflet map instance centred on Gilgit-Baltistan.
 *
 * @param {string} containerId  DOM element id for the map container.
 * @returns {L.Map} The initialised Leaflet map.
 */
export function initMap(containerId) {
  // Create the map centred on GB
  const map = L.map(containerId, {
    center: [GB_CENTER.lat, GB_CENTER.lng],
    zoom: GB_ZOOM,
    zoomControl: true,
    attributionControl: true
  });

  // CartoDB Dark Matter tile layer
  L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> ' +
      'contributors &copy; <a href="https://carto.com/">CARTO</a>',
    subdomains: 'abcd',
    maxZoom: 19
  }).addTo(map);

  // Initialise shared layer groups
  markerLayer = L.layerGroup().addTo(map);
  heatLayer = L.layerGroup().addTo(map);

  // Draw the GB boundary overlay
  highlightGBRegion(map);

  return map;
}

// ---------------------------------------------------------------------------
// 2. Event Markers
// ---------------------------------------------------------------------------

/**
 * Build the inner HTML for a marker's popup.
 *
 * @param {Object} event      EONET-style event object.
 * @param {Object} catConfig  Category configuration from getCategoryConfig().
 * @returns {string} HTML string for the popup content.
 */
function buildPopupHTML(event, catConfig) {
  const date = getEventDate(event);
  const magnitude = getEventMagnitude(event);
  const isOpen = event.closed === null || event.closed === undefined;

  // Status badge colours
  const statusColor = isOpen ? '#2ecc71' : '#95a5a6';
  const statusLabel = isOpen ? 'Open' : 'Closed';

  // EONET event link (fallback to sources or generic)
  const eonetLink =
    (event.sources && event.sources.length > 0 && event.sources[0].url) ||
    (event.link) ||
    `https://eonet.gsfc.nasa.gov/api/v3/events/${event.id}`;

  let html = `
    <div style="min-width:200px;font-family:sans-serif;line-height:1.5;">
      <div style="font-weight:700;font-size:14px;margin-bottom:6px;">
        ${event.title || 'Unknown Event'}
      </div>
      <div style="margin-bottom:4px;">
        <span>${catConfig.icon}</span>
        <span style="color:${catConfig.color};font-weight:600;">
          ${catConfig.title}
        </span>
      </div>`;

  if (date) {
    html += `
      <div style="font-size:12px;color:#bbb;margin-bottom:2px;">
        📅 ${formatDate(date)} <span style="opacity:0.7;">(${timeAgo(date)})</span>
      </div>`;
  }

  if (magnitude !== null && magnitude !== undefined) {
    html += `
      <div style="font-size:12px;color:#bbb;margin-bottom:4px;">
        📏 Magnitude: <strong>${magnitude.value} ${magnitude.unit}</strong>
      </div>`;
  }

  html += `
      <div style="margin:6px 0;">
        <span style="
          display:inline-block;
          padding:2px 10px;
          border-radius:12px;
          font-size:11px;
          font-weight:600;
          color:#fff;
          background:${statusColor};
        ">${statusLabel}</span>
      </div>
      <div style="margin-top:6px;">
        <a href="${eonetLink}" target="_blank" rel="noopener noreferrer"
           style="color:#00e5ff;font-size:12px;text-decoration:none;">
          View on EONET ↗
        </a>
      </div>
    </div>`;

  return html;
}

/**
 * Clear existing markers and rebuild them from the supplied events array.
 *
 * @param {L.Map}   map    The Leaflet map instance.
 * @param {Array}   events Array of EONET-style event objects.
 */
export function updateEventMarkers(map, events) {
  if (!markerLayer) {
    markerLayer = L.layerGroup().addTo(map);
  }

  // Clear all previous markers
  markerLayer.clearLayers();

  if (!events || events.length === 0) return;

  events.forEach((event) => {
    const coords = getEventCoordinates(event);
    if (!coords) return; // skip events without valid coordinates

    const catId = (event.categories && event.categories.length > 0) ? event.categories[0].id : 'unknown';
    const catConfig = getCategoryConfig(catId);
    const isOpen = event.closed === null || event.closed === undefined;

    // Build the custom divIcon — coloured circle with category emoji
    const pulseClass = isOpen ? 'marker-pulse' : '';
    const iconHTML = `
      <div class="event-marker ${pulseClass}" style="
        width: 30px;
        height: 30px;
        border-radius: 50%;
        background: ${catConfig.color};
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 15px;
        box-shadow: 0 0 8px ${catConfig.color}88;
        cursor: pointer;
      ">
        ${catConfig.icon}
      </div>`;

    const icon = L.divIcon({
      html: iconHTML,
      className: '', // prevent Leaflet's default white-box class
      iconSize: [30, 30],
      iconAnchor: [15, 15],
      popupAnchor: [0, -18]
    });

    const marker = L.marker([coords.lat, coords.lng], { icon });
    marker.bindPopup(buildPopupHTML(event, catConfig), {
      maxWidth: 280,
      className: 'disaster-popup'
    });

    markerLayer.addLayer(marker);
  });
}

// ---------------------------------------------------------------------------
// 3. Fly To Event
// ---------------------------------------------------------------------------

/**
 * Smoothly fly the map to the given event's location at zoom level 10.
 *
 * @param {L.Map}  map   The Leaflet map instance.
 * @param {Object} event EONET-style event object.
 */
export function flyToEvent(map, event) {
  const coords = getEventCoordinates(event);
  if (!coords) return;

  map.flyTo([coords.lat, coords.lng], 10, {
    duration: 1.5,
    easeLinearity: 0.25
  });
}

// ---------------------------------------------------------------------------
// 4. Highlight GB Region
// ---------------------------------------------------------------------------

/**
 * Add or refresh the semi-transparent cyan polygon overlay representing
 * the Gilgit-Baltistan boundary.
 *
 * @param {L.Map} map The Leaflet map instance.
 */
export function highlightGBRegion(map) {
  // Remove existing boundary layer if present
  if (gbBoundaryLayer) {
    map.removeLayer(gbBoundaryLayer);
    gbBoundaryLayer = null;
  }

  if (!GB_BOUNDARY || GB_BOUNDARY.length === 0) return;

  // GB_BOUNDARY is expected as an array of [lat, lng] pairs
  gbBoundaryLayer = L.polygon(GB_BOUNDARY, {
    color: '#00e5ff',       // cyan border
    weight: 2,
    opacity: 0.7,
    fillColor: '#00e5ff',
    fillOpacity: 0.08,
    dashArray: '6, 4',
    interactive: false       // don't capture mouse events
  }).addTo(map);
}

// ---------------------------------------------------------------------------
// 5. (Layer Group management is handled via markerLayer — see §2 above)
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// 6. Heat Indicators
// ---------------------------------------------------------------------------

/**
 * Create large, low-opacity circle markers at each event location as a
 * simple heat-map effect.  Uses category colours and a 20 km radius.
 *
 * @param {L.Map}  map    The Leaflet map instance.
 * @param {Array}  events Array of EONET-style event objects.
 */
export function updateHeatOverlay(map, events) {
  if (!heatLayer) {
    heatLayer = L.layerGroup().addTo(map);
  }

  // Clear previous heat circles
  heatLayer.clearLayers();

  if (!events || events.length === 0) return;

  events.forEach((event) => {
    const coords = getEventCoordinates(event);
    if (!coords) return;

    const catId = (event.categories && event.categories.length > 0) ? event.categories[0].id : 'unknown';
    const catConfig = getCategoryConfig(catId);

    const circle = L.circle([coords.lat, coords.lng], {
      radius: 20000,           // 20 km
      color: catConfig.color,
      weight: 0,
      fillColor: catConfig.color,
      fillOpacity: 0.15,
      interactive: false       // purely decorative
    });

    heatLayer.addLayer(circle);
  });
}

// ---------------------------------------------------------------------------
// Module loaded confirmation
// ---------------------------------------------------------------------------
console.log('✅ Map module loaded');
