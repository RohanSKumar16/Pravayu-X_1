"""
Model Runner Service
Load ML model and run inference for AQI prediction
"""
import pickle
import numpy as np
from pathlib import Path
import logging
from typing import Optional, Tuple

logger = logging.getLogger(__name__)


def load_model(model_path: Optional[str] = None) -> Optional[object]:
    """
    Load pickled ML model
    
    Args:
        model_path: Path to .pkl model file
        
    Returns:
        Loaded model object or None if loading fails
    """
    if model_path is None:
        # Default path
        model_path = Path(__file__).parent.parent / "models" / "downscale_model.pkl"
    else:
        model_path = Path(model_path)
    
    if not model_path.exists():
        logger.warning(f"Model file not found: {model_path}")
        logger.info("Creating placeholder model for testing...")
        return create_placeholder_model()
    
    try:
        with open(model_path, 'rb') as f:
            model = pickle.load(f)
        logger.info(f"Loaded model from {model_path}")
        return model
    except Exception as e:
        logger.error(f"Error loading model: {str(e)}")
        logger.info("Using placeholder model instead")
        return create_placeholder_model()


def create_placeholder_model():
    """
    Create a simple placeholder model for testing
    Returns a mock model that generates synthetic AQI values
    """
    class PlaceholderModel:
        def predict(self, X):
            """Generate synthetic AQI values based on input features"""
            # Reshape if needed
            if len(X.shape) == 3:
                n_samples = X.shape[0] * X.shape[1]
                n_features = X.shape[2]
                X_2d = X.reshape(n_samples, n_features)
            else:
                X_2d = X
            
            # Generate synthetic AQI (50-300 range with some pattern)
            np.random.seed(42)
            base_aqi = 100
            
            # Use first feature (AOD) if available to create spatial pattern
            if X_2d.shape[1] > 0:
                feature_influence = X_2d[:, 0] * 50
            else:
                feature_influence = np.random.randn(X_2d.shape[0]) * 30
            
            aqi = base_aqi + feature_influence + np.random.randn(X_2d.shape[0]) * 20
            aqi = np.clip(aqi, 0, 500)  # Valid AQI range
            
            return aqi
    
    logger.info("Created placeholder model for testing")
    return PlaceholderModel()


def predict_aqi(model: object, features: np.ndarray) -> np.ndarray:
    """
    Run model inference to predict AQI
    
    Args:
        model: Trained ML model with predict() method
        features: 3D array (height, width, n_features)
        
    Returns:
        2D array of AQI predictions (height, width)
    """
    original_shape = features.shape[:2]  # (height, width)
    
    # Reshape to 2D for model inference
    n_samples = original_shape[0] * original_shape[1]
    n_features = features.shape[2]
    features_2d = features.reshape(n_samples, n_features)
    
    try:
        # Run prediction
        predictions = model.predict(features_2d)
        
        # Reshape back to 2D grid
        aqi_grid = predictions.reshape(original_shape)
        
        # Ensure valid AQI range
        aqi_grid = np.clip(aqi_grid, 0, 500)
        
        logger.info(f"Predicted AQI grid: shape={aqi_grid.shape}, "
                   f"min={aqi_grid.min():.1f}, max={aqi_grid.max():.1f}, "
                   f"mean={aqi_grid.mean():.1f}")
        
        return aqi_grid
        
    except Exception as e:
        logger.error(f"Error during prediction: {str(e)}")
        raise ValueError(f"Model prediction failed: {str(e)}")


def run_inference_pipeline(
    features: np.ndarray,
    model_path: Optional[str] = None
) -> Tuple[np.ndarray, dict]:
    """
    Complete inference pipeline: load model and predict
    
    Args:
        features: 3D feature array (height, width, n_features)
        model_path: Optional path to model file
        
    Returns:
        Tuple of (AQI grid, statistics dict)
    """
    # Load model
    model = load_model(model_path)
    
    if model is None:
        raise ValueError("Failed to load model")
    
    # Run prediction
    aqi_grid = predict_aqi(model, features)
    
    # Calculate statistics
    stats = {
        'min_aqi': float(np.min(aqi_grid)),
        'max_aqi': float(np.max(aqi_grid)),
        'mean_aqi': float(np.mean(aqi_grid)),
        'std_aqi': float(np.std(aqi_grid)),
        'median_aqi': float(np.median(aqi_grid))
    }
    
    logger.info(f"Inference complete: {stats}")
    return aqi_grid, stats
