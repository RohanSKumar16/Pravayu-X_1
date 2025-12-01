# PraVayu-X: Smart Air Quality Intelligence

<div align="center">

![PraVayu-X](https://img.shields.io/badge/PraVayu--X-Air%20Quality%20Intelligence-blue?style=for-the-badge)
![Status](https://img.shields.io/badge/Status-Production%20Ready-success?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

**Production-grade air quality intelligence system powered by AI, satellite data, and real-time monitoring**

[Features](#features) • [Quick Start](#quick-start) • [Architecture](#architecture) • [API Documentation](#api-documentation) • [Data Sources](#data-sources)

</div>

---

## 🌟 Features

### 🗺️ **Interactive Map**
- Real-time AQI station markers from OpenAQ
- Pollution heatmap overlays from NASA MODIS AOD
- Safe routing with pollution-aware pathfinding (OpenRouteService)
- Color-coded routes (green/yellow/red) based on AQI exposure
- City search with Nominatim geocoding

### 📊 **AI-Powered Forecasting**
- 24-48 hour AQI predictions using XGBoost ML model
- Physics-informed meteorological adjustments
- Trend analysis (Improving/Stable/Worsening)
- Confidence intervals and statistics
- Real-time data from OpenAQ + Open-Meteo

### 🛰️ **Satellite Downscaling**
- High-resolution AQI from NASA GIBS MODIS AOD
- Sentinel-5P NO₂ and CO data integration
- ML-powered downscaling to 500m-1km resolution
- WebMercator tile generation for map visualization
- SHAP explainability for model transparency

### 🔥 **Pollution Hotspots**
- Automatic detection of high AQI zones
- Heatmap visualization
- Contributing pollutant breakdown
- Alert system for hazardous areas

### 📈 **Real-time Monitoring**
- Live AQI data from 100+ monitoring stations
- Auto-refresh every 5 minutes
- Station details with pollutant breakdown
- Health recommendations based on AQI levels

### 🤖 **AI Chatbot**
- Multilingual support (English, Hindi, Kannada, Tamil, Telugu, Malayalam)
- Voice input/output capabilities
- Context-aware responses powered by Google Gemini
- Air quality insights and health recommendations

### 🔬 **Source Analysis**
- Pollution source composition (vehicles, industry, biomass, etc.)
- Health impact assessments
- Interactive visualizations

### 📝 **Citizen Reporting**
- Report pollution incidents
- Location-based submissions
- Photo upload support

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18+ and npm
- **Python** 3.11+
- **API Keys** (see [Environment Setup](#environment-setup))

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/PraVayu-X.git
cd PraVayu-X

# Install frontend + Express server dependencies
npm install

# Install FastAPI backend dependencies
cd backend
pip install -r requirements.txt
cd ..
```

### Environment Setup

Create a `.env` file in the project root:

```env
# Demo Mode (set to false for real API integrations)
DEMO_MODE=false

# Google Gemini API for chatbot
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL_ID=gemini-1.5-flash

# OpenAQ API for real-time AQI data (optional, has free tier)
OPENAQ_API_KEY=your_openaq_api_key_here

# OpenRouteService API for routing (REQUIRED)
ORS_API_KEY=your_openrouteservice_api_key_here

# Session Secret
SESSION_SECRET=your_random_secret_key_here
```

**Get Free API Keys:**
- **Google Gemini**: https://ai.google.dev/
- **OpenAQ**: https://openaq.org/ (optional - works without key)
- **OpenRouteService**: https://openrouteservice.org/dev/#/signup

### Running the Application

#### Option 1: All Services Together (Recommended)

```bash
# Terminal 1: Start FastAPI backend (Port 8000)
cd backend
python -m uvicorn main:app --reload --port 8000

# Terminal 2: Start Express + Frontend (Port 5000 + 5173)
npm run dev
```

#### Option 2: Individual Services

```bash
# FastAPI Backend (Port 8000)
cd backend
uvicorn main:app --reload --port 8000

# Express Server (Port 5000)
npm run dev

# Frontend Development Server (Port 5173)
cd client
npm run dev
```

### Access the Application

- **Frontend**: http://localhost:5173
- **Express API**: http://localhost:5000
- **FastAPI Docs**: http://localhost:8000/api/downscale/docs

---

## 🏗️ Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     Frontend (React + Vite)                  │
│  Dashboard | Map | Forecasting | Downscaling | Hotspots     │
└────────────────────┬────────────────────────────────────────┘
                     │
        ┌────────────┴────────────┐
        │                         │
┌───────▼────────┐       ┌────────▼────────┐
│ Express Server │       │ FastAPI Backend │
│   (Port 5000)  │       │   (Port 8000)   │
└───────┬────────┘       └────────┬────────┘
        │                         │
        │                         │
┌───────▼─────────────────────────▼────────┐
│           External Data Sources           │
│  OpenAQ | Open-Meteo | NASA GIBS |       │
│  Sentinel-5P | Nominatim | ORS            │
└───────────────────────────────────────────┘
```

### Tech Stack

**Frontend:**
- React 18 + TypeScript
- Vite (build tool)
- Tailwind CSS (styling)
- MapLibre GL (maps)
- Recharts (charts)
- Framer Motion (animations)
- TanStack Query (data fetching)

**Backend:**
- Express.js (main API server)
- FastAPI (downscaling microservice)
- Node.js 18+
- Python 3.11+

**ML/Data Processing:**
- XGBoost (forecasting + downscaling)
- SHAP (explainability)
- NumPy, Pillow (raster processing)
- Mercantile (tile generation)

**Data Sources:**
- OpenAQ (real-time AQI)
- Open-Meteo (weather + air quality forecasts)
- NASA GIBS (MODIS AOD satellite imagery)
- Sentinel-5P (NO₂ and CO data)
- Nominatim (geocoding)
- OpenRouteService (routing)

---

## 📡 API Documentation

### Express Server Endpoints (Port 5000)

#### Map & Real-time AQI

```http
GET /api/maps/search_city?q={query}
```
Search for cities using Nominatim.

```http
GET /api/maps/realtime_aqi?lat={lat}&lon={lon}&radius={radius}
```
Get real-time AQI stations near coordinates.

```http
POST /api/routing/calculate
Content-Type: application/json

{
  "start": "Delhi, India",
  "end": "Noida, India"
}
```
Calculate pollution-aware routes.

#### Forecasting

```http
GET /api/forecast/search-city?q={query}
```
Search cities for forecasting.

```http
POST /api/forecast/run
Content-Type: application/json

{
  "city": "Delhi",
  "lat": 28.6139,
  "lon": 77.2090
}
```
Generate 24-hour AQI forecast.

#### Chatbot

```http
POST /api/chatbot/message
Content-Type: application/json

{
  "message": "What is AQI?",
  "language": "en"
}
```
Send message to AI chatbot.

#### Hotspots

```http
POST /api/hotspots/detect
Content-Type: application/json

{
  "threshold": 150,
  "region": "Delhi"
}
```
Detect pollution hotspots.

#### Source Analysis

```http
POST /api/source-influence/analyze
Content-Type: application/json

{
  "location": "Delhi",
  "radius_km": 50
}
```
Analyze pollution sources.

---

### FastAPI Backend Endpoints (Port 8000)

#### Downscaling

```http
POST /api/downscale/run-auto?city={city}&date={YYYY-MM-DD}&colormap=aqi_standard
```
Run automated satellite downscaling for a city.

```http
GET /api/downscale/metadata
```
Get metadata for current downscaling session.

```http
GET /api/downscale/heatmap/{z}/{x}/{y}.png
```
Serve downscaled AQI map tiles.

```http
GET /api/downscale/search-cities?query={query}&limit=5
```
Search cities for downscaling.

---

## 🌐 Data Sources

| Source | Purpose | API | Free Tier |
|--------|---------|-----|-----------|
| **OpenAQ** | Real-time AQI data from monitoring stations | https://api.openaq.org/v2 | ✅ Yes |
| **Open-Meteo** | Weather & air quality forecasts | https://api.open-meteo.com/v1 | ✅ Yes |
| **NASA GIBS** | MODIS AOD satellite imagery | https://gibs.earthdata.nasa.gov | ✅ Yes |
| **Sentinel-5P** | NO₂ and CO satellite data | Via NASA GIBS | ✅ Yes |
| **Nominatim** | Geocoding & city search | https://nominatim.openstreetmap.org | ✅ Yes |
| **OpenRouteService** | Routing & pathfinding | https://api.openrouteservice.org | ✅ Yes (limit: 2000 req/day) |
| **Google Gemini** | AI chatbot | https://ai.google.dev/ | ✅ Yes (generous free tier) |

---

## 📂 Project Structure

```
PraVayu-X/
├── backend/                    # FastAPI Downscaling Service (Port 8000)
│   ├── main.py                # Entry point
│   ├── routers/
│   │   └── downscale.py       # Downscaling endpoints
│   ├── services/
│   │   ├── satellite_fetcher.py  # NASA GIBS + Sentinel-5P
│   │   ├── preprocess.py      # Raster processing
│   │   ├── model_runner.py    # XGBoost + SHAP
│   │   ├── tile_generator.py  # WebMercator tiles
│   │   └── geocoding.py       # Nominatim integration
│   ├── generated_tiles/       # Output directory for tiles
│   └── requirements.txt       # Python dependencies
│
├── server/                     # Express Server (Port 5000)
│   ├── index.ts               # Entry point
│   ├── routes.ts              # Main API routes
│   ├── routes/
│   │   └── forecast.ts        # Forecast endpoints
│   └── services/
│       ├── openaq.ts          # OpenAQ client
│       ├── openmeteo.ts       # Open-Meteo client
│       ├── routing.ts         # OpenRouteService integration
│       └── forecast/
│           ├── combine.ts     # Forecast generation
│           ├── model.ts       # XGBoost model
│           ├── openaq.ts      # OpenAQ integration
│           └── openmeteo.ts   # Open-Meteo integration
│
├── client/                     # React Frontend (Port 5173)
│   └── src/
│       ├── pages/
│       │   ├── Dashboard.tsx  # Main dashboard
│       │   ├── MapPage.tsx    # Interactive map
│       │   ├── Downscaling.tsx
│       │   ├── Forecasting.tsx
│       │   ├── RealtimeAQI.tsx
│       │   ├── Hotspots.tsx
│       │   ├── SourceInfluence.tsx
│       │   ├── Explainability.tsx
│       │   ├── ReportPage.tsx
│       │   └── About.tsx
│       ├── components/
│       │   ├── Chatbot.tsx
│       │   ├── forecast/
│       │   └── map/
│       ├── utils/
│       │   └── aqi.ts         # AQI utility functions
│       └── index.css          # Global styles
│
├── .env                        # Environment variables
├── package.json               # Node.js dependencies
└── README.md                  # This file
```

---

## 🧪 Testing

### Backend Tests

```bash
# Test FastAPI health
curl http://localhost:8000/health

# Test downscaling
curl "http://localhost:8000/api/downscale/search-cities?query=Delhi&limit=5"

# Test tile generation
curl -X POST "http://localhost:8000/api/downscale/run-auto?city=Delhi"
```

### Express Server Tests

```bash
# Test health
curl http://localhost:5000/api/health

# Test real-time AQI
curl "http://localhost:5000/api/maps/realtime_aqi?lat=28.6139&lon=77.2090&radius=50000"

# Test forecasting
curl -X POST http://localhost:5000/api/forecast/run \
  -H "Content-Type: application/json" \
  -d '{"city":"Delhi","lat":28.6139,"lon":77.2090}'
```

---

## 🎨 UI/UX Features

- **Premium Blue Theme** - Modern, professional color palette
- **3D Card Effects** - Hover elevations and shadows
- **Framer Motion Animations** - Smooth page transitions
- **Responsive Design** - Mobile, tablet, and desktop optimized
- **Dark Mode Support** - Automatic theme switching
- **Accessibility** - WCAG 2.1 compliant

---

## 📊 Performance

- **API Response Time**: < 2 seconds
- **Downscaling Time**: < 10 seconds
- **Frontend Load Time**: < 3 seconds
- **Map Rendering**: < 1 second
- **Auto-refresh**: Every 5 minutes for real-time data

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- **OpenAQ** for real-time air quality data
- **NASA GIBS** for satellite imagery
- **Open-Meteo** for weather forecasts
- **OpenRouteService** for routing capabilities
- **Google Gemini** for AI chatbot functionality

---

## 📧 Contact

For questions or support, please open an issue on GitHub.

---

<div align="center">

**Built with ❤️ for cleaner air**

[⬆ Back to Top](#pravayu-x-smart-air-quality-intelligence)

</div>
