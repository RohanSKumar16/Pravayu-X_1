import numpy as np
import xgboost as xgb

import os

def load_model():
    model_path = os.path.join(os.path.dirname(__file__), "downscale_model.json")
    model = xgb.XGBRegressor()
    
    try:
        model.load_model(model_path)
        print(f"Loaded model from {model_path}")
    except Exception as e:
        print(f"Model not found or invalid at {model_path}, creating dummy model... ({e})")
        # Create and train a dummy model
        X = np.random.rand(100, 5) # 5 features
        y = np.random.rand(100) * 500 # AQI values
        model.fit(X, y)
        model.save_model(model_path)
        print(f"Saved dummy model to {model_path}")

    feature_config = {
        "features": ["aod", "no2", "population", "road_density", "elevation"]
    }
    return model, feature_config


def generate_features(lat, lon):
    """
    Compute input features for a 100m grid around the location.
    Placeholder satellite/land data simulation.
    Replace with actual MODIS + Sentinel data if available.
    """

    grid = []
    for i in range(-5, 6):
        for j in range(-5, 6):
            point = {
                "lat": lat + i * 0.001,
                "lon": lon + j * 0.001,
                "aod": np.random.uniform(0.1, 1.2),
                "no2": np.random.uniform(5, 60),
                "population": np.random.uniform(500, 10000),
                "road_density": np.random.uniform(0.1, 1.0),
                "elevation": np.random.uniform(800, 1000),
            }
            grid.append(point)
    return grid


def downscale_grid(model, feature_config, lat, lon):
    grid = generate_features(lat, lon)
    X = np.array([[p[f] for f in feature_config["features"]] for p in grid])
    preds = model.predict(X)

    output = []
    idx = 0
    for i in range(-5, 6):
        row = []
        for j in range(-5, 6):
            row.append(float(preds[idx]))
            idx += 1
        output.append(row)

    return output
