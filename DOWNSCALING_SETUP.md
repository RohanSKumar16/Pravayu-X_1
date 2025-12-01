# PraVayu-X Downscaling Feature - Installation Guide

## Overview

The Downscaling Feature is a complete GIS-based, ML-powered system for converting satellite data (MODIS AOD, Sentinel-5P NO2/CO) into high-resolution AQI heatmaps using FastAPI backend and React frontend with Mapbox visualization.

## Architecture

- **Backend**: FastAPI microservice (`/backend/`)
- **Frontend**: React + Mapbox GL (`/client/src/pages/Downscaling.tsx`)
- **GIS Processing**: RasterIO, GDAL, xarray
- **ML**: XGBoost/scikit-learn
- **Visualization**: Web-Mercator tiles (PNG, z=8-15)

## Prerequisites

### System Requirements
- Python 3.9+
- Node.js 16+
- GDAL library (for raster processing)

### Windows GDAL Installation
```powershell
# Option 1: Using OSGeo4W (Recommended)
# Download and install from: https://trac.osgeo.org/osgeo4w/

# Option 2: Using Conda
conda install -c conda-forge gdal

# Option 3: Using pip with pre-built wheels
pip install GDAL-3.8.0-cp311-cp311-win_amd64.whl
# Download wheels from: https://www.lfd.uci.edu/~gohlke/pythonlibs/#gdal
```

## Backend Installation

### 1. Navigate to Backend Directory
```bash
cd backend
```

### 2. Create Virtual Environment (Recommended)
```bash
python -m venv venv
.\venv\Scripts\activate  # Windows
# source venv/bin/activate  # Linux/Mac
```

### 3. Install Dependencies
```bash
pip install -r requirements.txt
```

**Note**: If GDAL installation fails, install it separately first:
```bash
# Windows with Conda
conda install -c conda-forge gdal rasterio

# Then install remaining dependencies
pip install fastapi uvicorn numpy xarray pillow xgboost scikit-learn python-multipart scipy
```

### 4. Verify Installation
```bash
python -c "import rasterio; print('RasterIO OK')"
python -c "import xarray; print('xarray OK')"
python -c "from osgeo import gdal; print('GDAL OK')"
```

### 5. Start Backend Server
```bash
python main.py
```

The server will start on `http://localhost:8000`

**API Documentation**: Visit `http://localhost:8000/api/downscale/docs`

## Frontend Installation

### 1. Install Mapbox GL
```bash
# From project root
npm install mapbox-gl
```

### 2. Configure Mapbox Token

Edit `.env` file in project root:
```env
VITE_MAPBOX_TOKEN=your_mapbox_token_here
```

**Get a free Mapbox token**: https://account.mapbox.com/access-tokens/

**Note**: The system will work without a Mapbox token using OpenStreetMap as fallback, but Mapbox provides better performance and styling.

### 3. Start Frontend
```bash
npm run dev
```

The frontend will start on `http://localhost:5173`

## Usage

### Running Sample Downscaling

1. Navigate to `http://localhost:5173` and go to **Downscaling** page
2. Ensure **Sample Data** is selected
3. Choose a color map (AQI Standard, Viridis, Inferno, etc.)
4. Click **Run Downscaling**
5. Wait for processing (10-30 seconds)
6. View the heatmap on the map with statistics

### Uploading Custom Rasters

1. Select **Upload Files** tab
2. Drag and drop or click to upload:
   - **AOD Raster** (GeoTIFF or NetCDF) - Required
   - **NO₂ Raster** (GeoTIFF or NetCDF) - Required
   - **CO Raster** (GeoTIFF or NetCDF) - Optional
3. Click **Run Downscaling**
4. The system will:
   - Validate file formats and CRS
   - Reproject to common grid
   - Normalize features
   - Run ML inference
   - Generate map tiles
   - Display heatmap

### Controls

- **Opacity Slider**: Adjust heatmap transparency (0-100%)
- **Color Map**: Switch between visualization styles
- **Legend Toggle**: Show/hide AQI legend
- **Clear Button**: Remove heatmap and reset

## API Endpoints

### POST `/api/downscale/run`
Run the complete downscaling pipeline

**Request**:
- `use_sample` (bool): Use sample data
- `colormap` (string): Color map name
- `aod_file` (file): AOD raster (if not using sample)
- `no2_file` (file): NO2 raster (if not using sample)
- `co_file` (file): CO raster (optional)

**Response**:
```json
{
  "success": true,
  "min_aqi": 45.2,
  "max_aqi": 287.5,
  "mean_aqi": 142.3,
  "bounds": {
    "west": 77.0,
    "south": 28.4,
    "east": 77.5,
    "north": 28.9
  },
  "zoom_levels": [8, 9, 10, 11, 12, 13, 14, 15],
  "tile_count": 1024
}
```

### GET `/api/downscale/metadata`
Get metadata for current session

### GET `/api/downscale/heatmap/{z}/{x}/{y}.png`
Serve map tile (PNG)

### DELETE `/api/downscale/clear`
Clear all generated tiles

## Troubleshooting

### Backend Issues

**GDAL Import Error**:
```
ImportError: DLL load failed while importing _gdal
```
**Solution**: Install GDAL using Conda or OSGeo4W, ensure GDAL_DATA environment variable is set

**RasterIO Error**:
```
ModuleNotFoundError: No module named 'rasterio'
```
**Solution**: `conda install -c conda-forge rasterio` or use pre-built wheels

**Port Already in Use**:
```
ERROR: [Errno 10048] error while attempting to bind on address
```
**Solution**: Change port in `main.py`: `uvicorn.run(app, port=8001)`

### Frontend Issues

**Mapbox Token Warning**:
```
Mapbox token not found, using fallback
```
**Solution**: Add `VITE_MAPBOX_TOKEN` to `.env` file

**Tiles Not Loading**:
- Ensure backend is running on `http://localhost:8000`
- Check browser console for CORS errors
- Verify tiles were generated in `/backend/generated_tiles/`

**Map Not Displaying**:
- Check if `mapbox-gl` is installed: `npm list mapbox-gl`
- Verify CSS is imported in Downscaling.tsx
- Check browser console for errors

## File Structure

```
PraVayu-X/
├── backend/
│   ├── main.py                    # FastAPI app
│   ├── requirements.txt           # Python dependencies
│   ├── routers/
│   │   └── downscale.py          # API endpoints
│   ├── services/
│   │   ├── raster_loader.py      # GIS operations
│   │   ├── preprocess.py         # Feature processing
│   │   ├── model_runner.py       # ML inference
│   │   └── tile_generator.py     # Tile generation
│   ├── models/
│   │   └── downscale_model.pkl   # ML model
│   └── generated_tiles/          # Output tiles
│       ├── 8/x/y.png
│       ├── 9/x/y.png
│       └── metadata.json
├── client/src/
│   ├── pages/
│   │   └── Downscaling.tsx       # Main page
│   ├── components/downscaling/
│   │   ├── HeatmapLegend.tsx
│   │   ├── RasterUploader.tsx
│   │   ├── StatsPanel.tsx
│   │   └── LoadingOverlay.tsx
│   └── utils/
│       └── colorMaps.ts          # Color utilities
└── .env                          # Environment variables
```

## Performance Tips

1. **Tile Caching**: Tiles are cached in browser, clear cache if updating colormap
2. **Zoom Levels**: Higher zoom levels (14-15) generate more tiles, may take longer
3. **File Size**: Keep uploaded rasters under 50MB for best performance
4. **Resolution**: 1km grid resolution is optimal for city-scale analysis

## Next Steps

1. **Add Real Model**: Replace placeholder model with trained XGBoost model
2. **Optimize Tiles**: Implement tile compression and caching
3. **Add More Features**: Include landcover, population density
4. **Deploy**: Use Docker for production deployment

## Support

For issues or questions:
- Check API docs: `http://localhost:8000/api/downscale/docs`
- Review backend logs in terminal
- Check browser console for frontend errors

## License

Part of PraVayu-X Air Quality Intelligence System
