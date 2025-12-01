# PraVayu-X Map & Downscaling Setup Guide

## Overview

This guide covers the setup and configuration for the **Map Feature** and **Automated Downscaling Feature** of PraVayu-X.

## Prerequisites

- Node.js 18+ (for Express backend and React frontend)
- Python 3.11 (for FastAPI ML backend)
- npm or yarn

## API Keys Required

### Required (for routing feature):
- **OpenRouteService API Key**
  - Get it from: https://openrouteservice.org/dev/#/signup
  - Free tier: 2,000 requests/day
  - Add to `.env`: `ORS_API_KEY=your_key_here`

### Optional (but recommended):
- **Google Gemini API Key** (for chatbot)
  - Get it from: https://aistudio.google.com/app/apikey
  - Add to `.env`: `GEMINI_API_KEY=your_key_here`

### Free APIs (no key required):
- OpenStreetMap (map tiles)
- Nominatim (geocoding)
- OpenAQ (real-time AQI data)
- NASA GIBS (satellite data)
- Sentinel-5P (NO₂/CO data)
- Open-Meteo (weather data)

## Installation

### 1. Install Frontend Dependencies

```bash
npm install
```

### 2. Install Backend Dependencies (Python)

```bash
cd backend
pip install -r requirements.txt
```

Required Python packages:
- fastapi
- uvicorn
- httpx
- aiohttp
- numpy
- xarray
- pillow
- scikit-learn
- xgboost
- pyproj
- mercantile

### 3. Configure Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Edit `.env` and add your API keys:

```bash
# Required for routing
ORS_API_KEY=your_openrouteservice_api_key_here

# Optional
GEMINI_API_KEY=your_gemini_api_key_here
OPENAQ_API_KEY=your_openaq_api_key_here
```

## Running the Application

### Start All Services

You need to run **three** services:

#### 1. Express Backend (Port 5000)
```bash
npm run dev
```

#### 2. FastAPI ML Backend (Port 8000)
```bash
cd backend
py -3.11 -m uvicorn main:app --reload --port 8000
```

#### 3. React Frontend (Port 5173)
```bash
# In a new terminal
npx vite --port 5173
```

### Access the Application

- Frontend: http://localhost:5173
- Express API: http://localhost:5000
- FastAPI Docs: http://localhost:8000/api/downscale/docs

## Features

### Map Feature

#### City Search
1. Click on the "Explore" tab
2. Type a city name in the search box
3. Select from autocomplete suggestions
4. Map will center on the selected city
5. Real-time AQI stations will load automatically

#### Real-Time AQI Markers
- Color-coded markers show air quality at monitoring stations
- Click any marker to see detailed pollutant breakdown
- Auto-refreshes every 30 seconds

#### Safe Routing
1. Click on the "Routing" tab
2. Enter start location
3. Enter destination
4. Click "Calculate Routes"
5. View routes colored by AQI exposure:
   - **Green**: Safe (AQI 0-50)
   - **Yellow**: Moderate (AQI 51-100)
   - **Orange**: Unhealthy (AQI 101-200)
   - **Red**: Dangerous (AQI 200+)
6. Click any route to see details (distance, duration, exposure score)

#### AQI Heatmap
1. Click on the "Layers" tab
2. Toggle "AQI Heatmap" ON
3. Adjust opacity as needed
4. Heatmap shows downscaled AQI predictions (requires running downscaling first)

### Downscaling Feature

#### Automated Satellite Downscaling
1. Navigate to the Downscaling page
2. Search for a city
3. Select a date (default: today)
4. Choose a color map (aqi_standard, viridis, inferno, plasma, turbo)
5. Click "Run Downscaling"
6. Wait for processing (typically 30-60 seconds)
7. View the generated heatmap with statistics

#### What Happens During Downscaling:
1. **Geocoding**: City name → coordinates + bounding box
2. **Satellite Fetching**: 
   - MODIS AOD from NASA GIBS
   - Sentinel-5P NO₂ from ESA
   - Optional: Sentinel-5P CO
3. **Processing**:
   - Convert tiles to rasters
   - Reproject to EPSG:3857
   - Resample to 1km resolution
   - Normalize data
4. **ML Inference**: Run XGBoost model to predict AQI
5. **Tile Generation**: Create map tiles for zoom levels 8-15
6. **Display**: Show heatmap with statistics

## Troubleshooting

### Routing Not Working
- **Error**: "ORS_API_KEY not configured"
  - **Solution**: Add `ORS_API_KEY` to `.env` file

- **Error**: "Failed to calculate routes"
  - **Solution**: Check if ORS API key is valid and has remaining quota

### AQI Data Not Loading
- **Error**: "No AQI stations found"
  - **Solution**: Try a different city or larger radius. Some areas have limited monitoring stations.

- **Error**: "Failed to load AQI data"
  - **Solution**: Check internet connection. OpenAQ API may be temporarily unavailable.

### Downscaling Fails
- **Error**: "Satellite data unavailable"
  - **Solution**: Try a different date. Satellite data may not be available for all dates/locations.

- **Error**: "City not found"
  - **Solution**: Try a more specific city name or use a major city.

### Map Not Displaying
- **Error**: Blank map
  - **Solution**: Check browser console for errors. Ensure MapLibre GL CSS is loaded.

### FastAPI Not Starting
- **Error**: "Port 8000 already in use"
  - **Solution**: Kill existing process or use a different port:
    ```bash
    py -3.11 -m uvicorn main:app --reload --port 8001
    ```
    Then update frontend to use port 8001.

## API Endpoints

### Express Backend (Port 5000)

#### Map Endpoints
- `GET /api/maps/search_city?q=<city>` - Search for cities
- `GET /api/maps/realtime_aqi?lat=<lat>&lon=<lon>&radius=<radius>` - Get AQI stations
- `GET /api/maps/wind?lat=<lat>&lon=<lon>` - Get wind data
- `POST /api/routing/calculate` - Calculate safe routes
  ```json
  {
    "start": "RT Nagar, Bengaluru",
    "end": "Indiranagar, Bengaluru"
  }
  ```

### FastAPI Backend (Port 8000)

#### Downscaling Endpoints
- `POST /api/downscale/run-auto` - Run automated downscaling
  ```json
  {
    "city": "Bengaluru",
    "date": "2025-11-27",
    "colormap": "aqi_standard"
  }
  ```
- `GET /api/downscale/search-cities?query=<query>&limit=<limit>` - Search cities
- `GET /api/downscale/heatmap/{z}/{x}/{y}.png` - Get heatmap tiles
- `GET /api/downscale/metadata` - Get downscaling metadata
- `DELETE /api/downscale/clear` - Clear generated tiles

## Performance Tips

1. **Caching**: Heatmap tiles are cached for better performance
2. **Sampling**: Route AQI sampling uses every 10th point to reduce API calls
3. **Fallback Data**: Enable `DEMO_MODE=true` for testing without API keys
4. **Tile Cleanup**: Periodically clear old tiles to save disk space

## Architecture

```
PraVayu-X/
├── client/                 # React frontend
│   ├── src/
│   │   ├── pages/
│   │   │   ├── MapPage.tsx          # Main map interface
│   │   │   └── Downscaling.tsx      # Downscaling interface
│   │   ├── components/map/          # Map components
│   │   │   ├── CitySearch.tsx
│   │   │   ├── AQIStationMarkers.tsx
│   │   │   ├── RouteLayer.tsx
│   │   │   └── ...
│   │   └── utils/                   # Utilities
│   │       ├── aqi.ts
│   │       ├── routing.ts
│   │       ├── geocoding.ts
│   │       └── ...
├── server/                 # Express backend
│   ├── routes.ts                    # API routes
│   └── services/
│       └── routing.ts               # Routing service
└── backend/                # FastAPI ML backend
    ├── main.py
    ├── routers/
    │   └── downscale.py             # Downscaling routes
    └── services/
        ├── geocoding.py
        ├── satellite_fetcher.py
        ├── raster_loader.py
        ├── preprocess.py
        ├── model_runner.py
        └── tile_generator.py
```

## License

MIT License - See LICENSE file for details

## Support

For issues or questions:
1. Check this documentation
2. Review the implementation plan
3. Check browser console for errors
4. Review server logs
