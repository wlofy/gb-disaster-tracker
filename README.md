<p align="center">
  <img src="https://img.shields.io/badge/NASA-EONET%20v3-0B3D91?style=for-the-badge&logo=nasa&logoColor=white" alt="NASA EONET">
  <img src="https://img.shields.io/badge/TensorFlow.js-ML%20Predictions-FF6F00?style=for-the-badge&logo=tensorflow&logoColor=white" alt="TensorFlow.js">
  <img src="https://img.shields.io/badge/Leaflet-Interactive%20Map-199900?style=for-the-badge&logo=leaflet&logoColor=white" alt="Leaflet">
  <img src="https://img.shields.io/badge/Chart.js-Analytics-FF6384?style=for-the-badge&logo=chartdotjs&logoColor=white" alt="Chart.js">
</p>

<h1 align="center">🛰️ GB DisasterScope</h1>

<p align="center">
  <strong>Real-time natural disaster tracking, analytics, and ML-powered predictions for Gilgit Baltistan, Pakistan</strong>
</p>

<p align="center">
  <em>Powered by NASA EONET (Earth Observatory Natural Event Tracker) API v3</em>
</p>

---

## 🌍 Overview

**GB DisasterScope** is a premium, fully client-side web application that monitors natural disasters in the **Gilgit Baltistan** region of Pakistan — one of the most geologically active and disaster-prone areas in the world. It pulls live satellite-sourced data from NASA's EONET API and runs **machine learning models directly in the browser** to analyze historical patterns and predict future disaster risks.

### Why Gilgit Baltistan?

Gilgit Baltistan sits at the confluence of the Karakoram, Himalaya, and Hindu Kush mountain ranges. The region faces:

- 🌊 **Glacial Lake Outburst Floods (GLOFs)** — peak June–September
- ⛰️ **Landslides** — monsoon-driven, causing road closures and casualties
- 🌍 **Earthquakes** — Karakoram Fault Zone, year-round seismic activity
- ❄️ **Avalanches** — heavy winter snowfall along mountain passes
- 🌪️ **Severe Storms** — monsoon-season extreme weather events

---

## ✨ Features

| Feature | Description |
|:--|:--|
| 🗺️ **Interactive Dark Map** | Leaflet map with CartoDB Dark Matter tiles, centered on GB with boundary overlay |
| 📍 **Live Event Markers** | Category-colored markers with emoji icons; pulsing animation for active events |
| 🔍 **Geographic Filtering** | EONET `bbox` parameter targets the GB region; client-side category filters |
| 📊 **5 Analytics Charts** | Monthly frequency, category breakdown, seasonal radar, disaster type bars, year-over-year comparison |
| 🤖 **ML Predictions** | TensorFlow.js dense neural networks for time-series forecasting and category risk classification |
| 📈 **6-Month Forecast** | Predicted monthly event counts for the upcoming half-year |
| ⚠️ **Risk Assessment** | Composite risk score combining seasonal baselines, active events, and ML model outputs |
| 🏔️ **Domain Knowledge** | Hardcoded GB-specific insights: GLOF season, avalanche corridors, monsoon patterns |
| 🔄 **Auto-Refresh** | Data refreshes every 15 minutes from NASA EONET |
| 📱 **Responsive Design** | Mobile-first layout with glassmorphic dark UI |

---

## 🚀 Getting Started

### Prerequisites

- A modern web browser (Chrome, Firefox, Edge, Safari)
- [Node.js](https://nodejs.org/) (for the local HTTP server) — or any static file server

### Run Locally

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/gb-disaster-tracker.git
cd gb-disaster-tracker

# Serve with any HTTP server (ES modules require HTTP, not file://)
npx -y http-server . -p 8080 --cors

# Open in browser
# → http://localhost:8080
```

> **Note:** The app uses ES modules (`type="module"`), so it must be served via HTTP — opening `index.html` directly from the filesystem won't work.

### No Build Step Required

This is a pure HTML/CSS/JS application. No bundler, no framework, no `npm install`. All dependencies are loaded via CDN.

---

## 🏗️ Architecture

```
gb-disaster-tracker/
├── index.html          # App shell with CDN imports
├── css/
│   └── styles.css      # Complete dark-mode design system
└── js/
    ├── app.js          # Main orchestrator & boot sequence
    ├── api.js          # NASA EONET API service layer
    ├── map.js          # Leaflet interactive map module
    ├── charts.js       # Chart.js visualizations (5 types)
    ├── ml.js           # TensorFlow.js ML prediction engine
    ├── dashboard.js    # UI controller & event rendering
    └── utils.js        # Constants, helpers, category configs
```

### Data Flow

```
NASA EONET API ──→ api.js ──→ app.js (orchestrator)
                                 ├──→ map.js      (markers, popups, heat overlay)
                                 ├──→ charts.js   (5 chart types)
                                 ├──→ ml.js       (train models → predictions)
                                 └──→ dashboard.js (stats, event list, UI)
```

---

## 🤖 Machine Learning

The app trains two neural network models **entirely in the browser** using TensorFlow.js:

### Time Series Forecasting
- **Input:** Sliding window of 6 monthly event counts
- **Architecture:** Dense(32, ReLU) → Dense(16, ReLU) → Dense(1)
- **Output:** Predicted event counts for the next 6 months
- **Training:** 50 epochs, MSE loss, Adam optimizer

### Category Risk Classifier
- **Input:** `[month, season_sin, season_cos, recent_event_count]`
- **Architecture:** Dense(32, ReLU) → Dropout(0.2) → Dense(16, ReLU) → Dense(N, Softmax)
- **Output:** Probability distribution over disaster categories
- **Training:** 30 epochs, categorical crossentropy, with synthetic data augmentation

### Synthetic Data Augmentation

Since EONET data for this specific region can be sparse, the ML engine augments real events with **synthetic training samples** derived from known seasonal baselines for Gilgit Baltistan:

- 🌊 Floods peak July–August (GLOF + monsoon)
- ⛰️ Landslides peak June–September
- ❄️ Snow/avalanche risk peaks December–February
- 🌍 Earthquake risk is constant (tectonic zone)

---

## 🌐 API Reference

This app uses the [NASA EONET API v3](https://eonet.gsfc.nasa.gov/docs/v3) — a free, open, no-authentication-required API.

### Key Endpoints Used

| Endpoint | Purpose |
|:--|:--|
| `GET /api/v3/events?bbox=...&status=open` | Active events in GB region |
| `GET /api/v3/events?bbox=...&status=all&days=365` | Historical events (1 year) |
| `GET /api/v3/categories` | Event category metadata |

### Bounding Box

The extended search region covers Northern Pakistan and surrounding areas:

```
bbox = 71.0, 38.5, 78.5, 33.0
        ↑      ↑     ↑     ↑
     min_lon max_lat max_lon min_lat
```

### Rate Limits

| Tier | Limit |
|:--|:--|
| No API key | 30 requests/hour, 50/day |
| With free API key | 1,000 requests/hour |

Register for a free key at [api.nasa.gov](https://api.nasa.gov/) if you need higher limits.

---

## 🎨 Design

- **Theme:** Premium dark mode with glassmorphism
- **Colors:** Deep navy backgrounds, cyan/amber/purple accents
- **Typography:** Inter (UI), JetBrains Mono (data/numbers)
- **Animations:** Counter animations, pulsing markers, gauge fills, smooth transitions
- **Responsive:** Adapts from mobile (320px) to ultrawide displays

---

## 📦 Dependencies (CDN)

| Library | Version | Purpose |
|:--|:--|:--|
| [Leaflet](https://leafletjs.com/) | 1.9.4 | Interactive mapping |
| [Chart.js](https://www.chartjs.org/) | 4.4.4 | Data visualizations |
| [TensorFlow.js](https://www.tensorflow.org/js) | 4.20.0 | In-browser ML |
| [Inter](https://fonts.google.com/specimen/Inter) | Variable | UI typography |
| [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono) | Variable | Monospace data display |

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

## 🙏 Acknowledgments

- **[NASA EONET](https://eonet.gsfc.nasa.gov/)** — Earth Observatory Natural Event Tracker API
- **[NASA Goddard Space Flight Center](https://www.nasa.gov/goddard)** — Data curation and API hosting
- **[OpenStreetMap](https://www.openstreetmap.org/)** contributors — Base map data
- **[CARTO](https://carto.com/)** — Dark Matter tile layer

---

<p align="center">
  Built with 🛰️ satellite data and 🧠 machine learning for the people of Gilgit Baltistan
</p>
