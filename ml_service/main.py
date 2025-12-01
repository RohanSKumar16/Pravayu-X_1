from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from model_downscale import load_model, downscale_grid
import uvicorn

app = FastAPI()
model, feature_config = load_model()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/downscale")
def downscale(lat: float, lon: float):
    """
    Returns 100m downscaled AQI grid around the given lat/lon.
    """
    grid = downscale_grid(model, feature_config, lat, lon)
    return {"grid": grid}

if __name__ == "__main__":
    try:
        print("Starting uvicorn on port 8001...")
        uvicorn.run(app, host="0.0.0.0", port=8001)
    except Exception as e:
        print(f"Failed to start uvicorn: {e}")
        import traceback
        traceback.print_exc()
