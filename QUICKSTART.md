# Quick Start Guide - Downscaling Feature

## 🚀 Quick Start (5 Minutes)

### Step 1: Install Backend Dependencies
```bash
cd backend
pip install fastapi uvicorn numpy pillow scipy scikit-learn xgboost python-multipart
```

**Note**: Skip GDAL/RasterIO for now - the system works with sample data without them.

### Step 2: Start Backend
```bash
python main.py
```
✅ Server running at `http://localhost:8000`

### Step 3: Start Frontend
```bash
# From project root
npm run dev
```
✅ Frontend running at `http://localhost:5173`

### Step 4: Test Downscaling
1. Go to `http://localhost:5173` → **Downscaling** page
2. Click **"Run Downscaling"** (Sample Data is pre-selected)
3. Wait 10-20 seconds
4. ✅ See heatmap on map with statistics!

---

## 📁 What Was Created

### Backend (`/backend/`)
- ✅ FastAPI microservice with 4 endpoints
- ✅ GIS services (raster loading, preprocessing, tile generation)
- ✅ ML inference with placeholder model
- ✅ Web-Mercator tile generation (PNG)

### Frontend (`/client/src/`)
- ✅ Complete Downscaling page with Mapbox GL
- ✅ 4 new components (Legend, Uploader, Stats, Loading)
- ✅ Color maps utility with 5 schemes
- ✅ Interactive controls and error handling

---

## 🎨 Features

- **Sample Data Mode**: Test without uploading files
- **File Upload**: Drag-and-drop GeoTIFF/NetCDF
- **5 Color Maps**: AQI Standard, Viridis, Inferno, Turbo, Plasma
- **Opacity Control**: Adjust heatmap transparency
- **Interactive Map**: Zoom, pan, legend toggle
- **Real-time Stats**: Min/Max/Mean AQI, bounding box

---

## 📚 Full Documentation

- **Installation**: [DOWNSCALING_SETUP.md](file:///c:/Users/Rohan%20S%20Kumar/OneDrive/Desktop/Rohan_Capstone_Project/PraVayu-X/DOWNSCALING_SETUP.md)
- **Walkthrough**: [walkthrough.md](file:///C:/Users/Rohan%20S%20Kumar/.gemini/antigravity/brain/9b9821cf-94ca-48d4-b4ee-af17e1d326ca/walkthrough.md)
- **API Docs**: `http://localhost:8000/api/downscale/docs`

---

## ⚙️ Optional: Add Mapbox Token

For better map styling, add to `.env`:
```env
VITE_MAPBOX_TOKEN=your_token_here
```
Get free token: https://account.mapbox.com/access-tokens/

---

## 🔧 Troubleshooting

**Backend won't start?**
- Make sure you're in `/backend/` directory
- Check Python version: `python --version` (need 3.9+)

**Frontend errors?**
- Run `npm install` from project root
- Clear browser cache

**No heatmap showing?**
- Check backend is running on port 8000
- Look for errors in browser console
- Verify tiles generated in `/backend/generated_tiles/`

---

## ✅ Success Checklist

- [ ] Backend starts without errors
- [ ] Frontend loads at localhost:5173
- [ ] Can click "Run Downscaling"
- [ ] Heatmap appears on map
- [ ] Statistics show Min/Max/Mean AQI
- [ ] Can adjust opacity slider
- [ ] Can toggle legend on/off

---

**Ready to go! 🎉**
