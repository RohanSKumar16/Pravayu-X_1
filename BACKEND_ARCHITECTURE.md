# PraVayu-X Backend Architecture & Implementation Guide
## Comprehensive Documentation for Building Air Quality Intelligence Systems

---

## 🎯 Project Overview

**PraVayu-X** is an AI-powered Air Quality Intelligence System built with:
- **Backend**: FastAPI (Python)
- **Frontend**: React + Vite
- **AI**: Google Gemini API
- **ML Models**: XGBoost, Random Forest, SHAP

---

## 📁 Backend Architecture

### Directory Structure
```
backend/
├── server.py                 # Main FastAPI application
├── routes/                   # API route modules
│   ├── __init__.py
│   ├── chatbot.py           # Gemini-powered chatbot
│   ├── forecasting.py       # AQI forecasting (XGBoost)
│   ├── realtime.py          # Real-time AQI data
│   ├── downscaling.py       # Satellite data downscaling
│   ├── hotspots.py          # Pollution hotspot detection
│   ├── source_influence.py  # Pollution source analysis
│   └── explainability.py    # SHAP model explanations
├── models/                   # Trained ML models (.pkl files)
├── data/                     # Data storage
└── .env                      # Environment variables
```

---

## 🤖 Chatbot Implementation (Gemini-Powered)

### Core Functionality

**File**: `backend/routes/chatbot.py`

#### 1. **API Configuration**
```python
import google.generativeai as genai
from dotenv import load_dotenv

# Load environment variables
load_dotenv()
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")

# Configure Gemini
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)
    model = genai.GenerativeModel('gemini-2.5-flash')
```

#### 2. **System Context (Domain-Specific)**
```python
SYSTEM_CONTEXT = """You are PraVayu-X AI Assistant, an expert in air quality, 
pollution monitoring, and environmental science.

Your knowledge includes:
- Air Quality Index (AQI) and health implications
- Pollutants: PM2.5, PM10, NO₂, CO, SO₂, O₃
- Satellite data and downscaling techniques
- ML for AQI forecasting
- Pollution sources and impacts
- Health effects and mitigation strategies

AQI Scale:
- 0-50: Good (Green)
- 51-100: Moderate (Yellow)
- 101-150: Unhealthy for Sensitive Groups (Orange)
- 151-200: Unhealthy (Red)
- 201-300: Very Unhealthy (Purple)
- 301+: Hazardous (Maroon)
"""
```

#### 3. **Fallback System**
```python
FALLBACK_RESPONSES = {
    "aqi": "AQI measures air pollution...",
    "pm2.5": "PM2.5 refers to fine particulate matter...",
    "forecast": "Our forecasting uses XGBoost ML...",
    "default": "I'm PraVayu-X AI Assistant..."
}

def get_fallback_response(message: str) -> str:
    """Keyword-based fallback when Gemini unavailable"""
    message_lower = message.lower()
    for key, value in FALLBACK_RESPONSES.items():
        if key in message_lower:
            return value
    return FALLBACK_RESPONSES["default"]
```

#### 4. **Main Endpoint**
```python
@router.post("/message")
async def send_message(chat: ChatMessage):
    try:
        if model and GEMINI_API_KEY:
            # Construct prompt with context
            prompt = f"{SYSTEM_CONTEXT}\n\nUser Question: {chat.message}\n\n
                      Provide a helpful, concise response (2-3 paragraphs max):"
            
            response = model.generate_content(prompt)
            ai_response = response.text
            powered_by = "Google Gemini"
        else:
            # Fallback responses
            ai_response = get_fallback_response(chat.message)
            powered_by = "Fallback"
        
        return {
            "success": True,
            "response": ai_response,
            "timestamp": datetime.now().isoformat(),
            "suggestions": [...],  # Related questions
            "powered_by": powered_by
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
```

### Key Features
✅ **Graceful Degradation**: Falls back to keyword matching if Gemini unavailable
✅ **Domain Context**: System prompt ensures relevant, accurate responses
✅ **Error Handling**: Catches Gemini API errors and uses fallback
✅ **Suggestions**: Provides follow-up questions
✅ **Timestamps**: Tracks conversation flow

---

## 🚀 FastAPI Server Setup

### Main Server Configuration

**File**: `backend/server.py`

```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="PraVayu-X API",
    description="AI-powered Air Quality Intelligence System",
    version="2.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc"
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",  # Vite dev server
        "http://localhost:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(chatbot_router, prefix="/api/chatbot", tags=["Chatbot"])
app.include_router(forecasting_router, prefix="/api/forecasting", tags=["Forecasting"])
# ... other routers
```

### Key Patterns
- **Modular Routing**: Each feature has its own router file
- **CORS**: Configured for local development
- **Auto Docs**: Swagger UI at `/api/docs`
- **Health Check**: `/health` endpoint for monitoring

---

## 📊 ML Model Integration Pattern

### Forecasting Example

**File**: `backend/routes/forecasting.py`

```python
import pickle
import pandas as pd
import numpy as np

# Load model
MODEL_PATH = "../models/forecasting_model.pkl"

def load_model():
    try:
        if os.path.exists(MODEL_PATH):
            with open(MODEL_PATH, "rb") as f:
                return pickle.load(f)
        return None
    except Exception as e:
        print(f"Error loading model: {e}")
        return None

# Feature engineering
def create_features(df):
    df = df.copy()
    
    # Lag features
    for lag in [1, 3, 6, 12, 24]:
        df[f'lag_{lag}h'] = df['aqi'].shift(lag)
    
    # Rolling statistics
    df['rolling_mean_6h'] = df['aqi'].rolling(6, min_periods=1).mean()
    df['rolling_std_6h'] = df['aqi'].rolling(6, min_periods=1).std()
    
    # Time features
    df['hour_sin'] = np.sin(2 * np.pi * df['hour'] / 24)
    df['hour_cos'] = np.cos(2 * np.pi * df['hour'] / 24)
    
    return df

# Prediction endpoint
@router.post("/predict")
async def predict_forecast(request: ForecastRequest):
    model = load_model()
    if model is None:
        raise HTTPException(status_code=500, detail="Model not found")
    
    # Generate features
    df = prepare_data()
    X, _ = create_features(df)
    
    # Multi-horizon forecasting
    forecasts = {}
    for horizon in [6, 12, 24, 48]:
        predictions = []
        for step in range(horizon):
            pred = model.predict(X.iloc[-1:].values)[0]
            predictions.append(float(pred))
            # Update features for next step
            X = update_features(X, pred)
        
        forecasts[f"{horizon}h"] = {
            "timestamps": [...],
            "predictions": predictions
        }
    
    return {"success": True, "forecasts": forecasts}
```

---

## 🌍 Real-Time Data Pattern

**File**: `backend/routes/realtime.py`

```python
# Sample data structure
SAMPLE_STATIONS = [
    {"id": 1, "name": "Delhi - CP", "lat": 28.6139, "lon": 77.2090, "aqi": 156},
    {"id": 2, "name": "Mumbai - Worli", "lat": 19.0176, "lon": 72.8181, "aqi": 89},
    # ...
]

def get_aqi_category(aqi: int) -> str:
    """Categorize AQI value"""
    if aqi <= 50: return "Good"
    elif aqi <= 100: return "Moderate"
    elif aqi <= 150: return "Unhealthy for Sensitive Groups"
    elif aqi <= 200: return "Unhealthy"
    elif aqi <= 300: return "Very Unhealthy"
    else: return "Hazardous"

@router.get("/stations")
async def get_stations():
    """Get all monitoring stations"""
    stations = []
    for station in SAMPLE_STATIONS:
        # Add variation for realism
        aqi = station["aqi"] + np.random.randint(-10, 10)
        aqi = max(0, min(500, aqi))
        
        stations.append({
            "id": station["id"],
            "name": station["name"],
            "aqi": aqi,
            "category": get_aqi_category(aqi),
            "pollutants": {
                "pm25": round(aqi * 0.4, 2),
                "pm10": round(aqi * 0.6, 2),
                "no2": round(aqi * 0.3, 2),
                "co": round(aqi * 0.2, 2)
            },
            "timestamp": datetime.now().isoformat()
        })
    
    return {"success": True, "stations": stations}
```

---

## 🔧 Environment Configuration

**File**: `.env`

```env
# Backend
BACKEND_HOST=0.0.0.0
BACKEND_PORT=8000

# Frontend
VITE_API_URL=http://localhost:8000

# Gemini AI
GEMINI_API_KEY=your_api_key_here

# Paths
MODEL_DIR=./models
DATA_DIR=./data
```

---

## 🎨 API Response Standards

### Success Response
```json
{
  "success": true,
  "data": {...},
  "message": "Operation completed",
  "timestamp": "2025-11-25T16:00:00"
}
```

### Error Response
```json
{
  "success": false,
  "error": "Error type",
  "detail": "Detailed error message",
  "timestamp": "2025-11-25T16:00:00"
}
```

---

## 🚦 Running the Backend

### Development
```bash
# Install dependencies
pip install fastapi uvicorn python-dotenv google-generativeai pandas numpy scikit-learn xgboost

# Run server
cd backend
python server.py

# Or with uvicorn
uvicorn server:app --reload --host 0.0.0.0 --port 8000
```

### Production
```bash
uvicorn server:app --host 0.0.0.0 --port 8000 --workers 4
```

---

## 📝 Best Practices Implemented

### 1. **Error Handling**
- Try-catch blocks in all endpoints
- Graceful degradation (fallback responses)
- Proper HTTP status codes

### 2. **Code Organization**
- Modular routing (separate files per feature)
- Pydantic models for request/response validation
- Reusable utility functions

### 3. **API Design**
- RESTful conventions
- Consistent response format
- Auto-generated documentation

### 4. **Performance**
- Model loaded once at startup
- Efficient data processing
- Async/await for I/O operations

### 5. **Security**
- Environment variables for secrets
- CORS configuration
- Input validation with Pydantic

---

## 🔄 Adapting for Your 2.0 Project

### Step-by-Step Guide

#### 1. **Setup Base Structure**
```bash
mkdir your-project-2.0
cd your-project-2.0
mkdir backend frontend
cd backend
mkdir routes models data
```

#### 2. **Copy Core Files**
- `server.py` - Main FastAPI app
- `routes/chatbot.py` - Gemini integration
- `.env.example` - Environment template

#### 3. **Customize Chatbot**
- Update `SYSTEM_CONTEXT` for your domain
- Modify `FALLBACK_RESPONSES` with your keywords
- Add domain-specific suggestions

#### 4. **Add Your Features**
- Create new route files in `routes/`
- Follow the pattern: router → endpoints → models
- Include in `server.py` with `app.include_router()`

#### 5. **Configure Environment**
```env
GEMINI_API_KEY=your_key
VITE_API_URL=http://localhost:8000
# Add your custom variables
```

#### 6. **Test & Deploy**
```bash
# Test locally
python server.py

# Access docs
http://localhost:8000/api/docs

# Deploy (example with Docker)
docker build -t your-app .
docker run -p 8000:8000 your-app
```

---

## 🎯 Key Takeaways

### Chatbot Implementation
✅ Use **system context** to guide AI responses
✅ Implement **fallback system** for reliability
✅ Add **domain-specific knowledge** in prompts
✅ Provide **suggestions** for better UX

### Backend Architecture
✅ **Modular routing** for scalability
✅ **Pydantic models** for validation
✅ **Error handling** at every layer
✅ **Auto documentation** with FastAPI

### ML Integration
✅ **Load models once** at startup
✅ **Feature engineering** in separate functions
✅ **Multi-step predictions** for forecasting
✅ **Graceful failures** when models unavailable

---

## 📚 Dependencies

```txt
fastapi==0.104.1
uvicorn[standard]==0.24.0
python-dotenv==1.0.0
google-generativeai==0.3.1
pydantic==2.5.0
pandas==2.1.3
numpy==1.26.2
scikit-learn==1.3.2
xgboost==2.0.2
```

---

## 🔗 Useful Resources

- **FastAPI Docs**: https://fastapi.tiangolo.com/
- **Gemini API**: https://ai.google.dev/
- **Pydantic**: https://docs.pydantic.dev/
- **Uvicorn**: https://www.uvicorn.org/

---

## 💡 Pro Tips

1. **Start Simple**: Begin with chatbot + one feature, then expand
2. **Test Early**: Use `/api/docs` to test endpoints immediately
3. **Version Control**: Use Git from day one
4. **Environment Files**: Never commit `.env`, use `.env.example`
5. **Logging**: Add proper logging for debugging
6. **Monitoring**: Implement health checks for production

---

**Built with ❤️ for PraVayu-X**
*Ready to power your 2.0 project!*
