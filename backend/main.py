"""
PraVayu-X Downscaling Microservice
FastAPI backend for GIS-based, ML-powered air quality downscaling
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import JSONResponse
import logging
import os
from pathlib import Path

from routers import downscale

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Create FastAPI app
app = FastAPI(
    title="PraVayu-X Downscaling API",
    description="GIS-based ML-powered air quality downscaling service",
    version="1.0.0",
    docs_url="/api/downscale/docs",
    redoc_url="/api/downscale/redoc"
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:3000",
        "http://localhost:5174",
        "*"  # For development - restrict in production
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(downscale.router, prefix="/api/downscale", tags=["Downscaling"])

# Health check endpoint
@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return JSONResponse(
        content={
            "status": "healthy",
            "service": "downscaling",
            "version": "1.0.0"
        }
    )

# Serve generated tiles as static files
tiles_dir = Path(__file__).parent / "generated_tiles"
if tiles_dir.exists():
    app.mount("/tiles", StaticFiles(directory=str(tiles_dir)), name="tiles")

if __name__ == "__main__":
    import uvicorn
    logger.info("Starting PraVayu-X Downscaling Service...")
    uvicorn.run(
        app,
        host="0.0.0.0",
        port=8000,
        log_level="info"
    )
