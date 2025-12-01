"""
Preprocessing Service (Pure Python - No Rasterio)
Feature normalization, resampling, and stacking for ML inference
"""
import numpy as np
from scipy import ndimage
from sklearn.preprocessing import StandardScaler
import logging
from typing import List, Tuple, Optional

logger = logging.getLogger(__name__)


def resample_bilinear(data: np.ndarray, target_shape: Tuple[int, int]) -> np.ndarray:
    """
    Resample 2D array using bilinear interpolation
    
    Args:
        data: Input 2D array
        target_shape: Target (height, width)
        
    Returns:
        Resampled array
    """
    if data.shape == target_shape:
        return data
    
    zoom_factors = (
        target_shape[0] / data.shape[0],
        target_shape[1] / data.shape[1]
    )
    
    resampled = ndimage.zoom(data, zoom_factors, order=1)  # order=1 for bilinear
    logger.info(f"Resampled from {data.shape} to {resampled.shape}")
    return resampled


def normalize_features(features: np.ndarray, method: str = 'standard') -> Tuple[np.ndarray, dict]:
    """
    Normalize feature arrays
    
    Args:
        features: 3D array (height, width, n_features)
        method: Normalization method ('standard', 'minmax')
        
    Returns:
        Tuple of (normalized features, normalization params)
    """
    original_shape = features.shape
    
    # Reshape to 2D for normalization
    n_samples = original_shape[0] * original_shape[1]
    n_features = original_shape[2]
    features_2d = features.reshape(n_samples, n_features)
    
    # Remove NaN values for fitting
    valid_mask = ~np.isnan(features_2d).any(axis=1)
    valid_features = features_2d[valid_mask]
    
    if method == 'standard':
        scaler = StandardScaler()
        scaler.fit(valid_features)
        
        # Transform all data (NaNs will remain NaN)
        normalized_2d = np.zeros_like(features_2d)
        normalized_2d[valid_mask] = scaler.transform(valid_features)
        normalized_2d[~valid_mask] = np.nan
        
        params = {
            'method': 'standard',
            'mean': scaler.mean_.tolist(),
            'std': scaler.scale_.tolist()
        }
        
    elif method == 'minmax':
        min_vals = np.nanmin(valid_features, axis=0)
        max_vals = np.nanmax(valid_features, axis=0)
        range_vals = max_vals - min_vals
        range_vals[range_vals == 0] = 1  # Avoid division by zero
        
        normalized_2d = (features_2d - min_vals) / range_vals
        
        params = {
            'method': 'minmax',
            'min': min_vals.tolist(),
            'max': max_vals.tolist()
        }
    else:
        raise ValueError(f"Unknown normalization method: {method}")
    
    # Reshape back to 3D
    normalized = normalized_2d.reshape(original_shape)
    
    logger.info(f"Normalized features using {method} method")
    return normalized, params


def stack_rasters(rasters: List[np.ndarray]) -> np.ndarray:
    """
    Stack multiple 2D rasters into a 3D feature array
    
    Args:
        rasters: List of 2D numpy arrays
        
    Returns:
        3D array (height, width, n_features)
    """
    if not rasters:
        raise ValueError("No rasters provided for stacking")
    
    # Ensure all rasters have the same shape
    shapes = [r.shape for r in rasters]
    if len(set(shapes)) > 1:
        raise ValueError(f"Rasters have different shapes: {shapes}")
    
    # Stack along new axis
    stacked = np.stack(rasters, axis=-1)
    
    logger.info(f"Stacked {len(rasters)} rasters into shape {stacked.shape}")
    return stacked


def handle_missing_values(data: np.ndarray, method: str = 'interpolate') -> np.ndarray:
    """
    Handle NaN values in raster data
    
    Args:
        data: Input array with potential NaN values
        method: Method to handle NaNs ('interpolate', 'fill_zero', 'fill_mean')
        
    Returns:
        Array with NaN values handled
    """
    if not np.isnan(data).any():
        return data
    
    if method == 'interpolate':
        # Use nearest neighbor interpolation for NaN values
        mask = np.isnan(data)
        if mask.all():
            logger.warning("All values are NaN, filling with zeros")
            return np.zeros_like(data)
        
        # Simple nearest neighbor fill
        from scipy.ndimage import distance_transform_edt
        indices = distance_transform_edt(mask, return_distances=False, return_indices=True)
        filled = data[tuple(indices)]
        
        logger.info(f"Interpolated {mask.sum()} NaN values")
        return filled
        
    elif method == 'fill_zero':
        filled = np.nan_to_num(data, nan=0.0)
        logger.info(f"Filled {np.isnan(data).sum()} NaN values with zeros")
        return filled
        
    elif method == 'fill_mean':
        mean_val = np.nanmean(data)
        filled = np.where(np.isnan(data), mean_val, data)
        logger.info(f"Filled {np.isnan(data).sum()} NaN values with mean: {mean_val:.2f}")
        return filled
    else:
        raise ValueError(f"Unknown method: {method}")


def prepare_features_for_inference(
    rasters: List[np.ndarray],
    normalize: bool = True
) -> Tuple[np.ndarray, dict]:
    """
    Complete preprocessing pipeline for ML inference
    
    Args:
        rasters: List of 2D raster arrays (AOD, NO2, CO, etc.)
        normalize: Whether to normalize features
        
    Returns:
        Tuple of (preprocessed features, metadata)
    """
    # Handle missing values in each raster
    processed_rasters = []
    for i, raster in enumerate(rasters):
        processed = handle_missing_values(raster, method='interpolate')
        processed_rasters.append(processed)
    
    # Stack into 3D array
    features = stack_rasters(processed_rasters)
    
    # Normalize if requested
    norm_params = None
    if normalize:
        features, norm_params = normalize_features(features, method='standard')
    
    metadata = {
        'n_features': len(rasters),
        'shape': features.shape,
        'normalization': norm_params
    }
    
    logger.info(f"Prepared features for inference: {features.shape}")
    return features, metadata


def crop_to_city_bounds(
    raster: np.ndarray,
    raster_bbox: list,
    city_bbox: list
) -> Tuple[np.ndarray, list]:
    """
    Crop raster to city bounding box
    
    Args:
        raster: Input raster array
        raster_bbox: [west, south, east, north] of raster
        city_bbox: [west, south, east, north] of city
        
    Returns:
        Tuple of (cropped raster, new bbox)
    """
    r_west, r_south, r_east, r_north = raster_bbox
    c_west, c_south, c_east, c_north = city_bbox
    
    height, width = raster.shape
    
    # Calculate pixel coordinates
    x_min = int(((c_west - r_west) / (r_east - r_west)) * width)
    x_max = int(((c_east - r_west) / (r_east - r_west)) * width)
    y_min = int(((r_north - c_north) / (r_north - r_south)) * height)
    y_max = int(((r_north - c_south) / (r_north - r_south)) * height)
    
    # Clamp to valid range
    x_min = max(0, min(x_min, width))
    x_max = max(0, min(x_max, width))
    y_min = max(0, min(y_min, height))
    y_max = max(0, min(y_max, height))
    
    # Crop
    cropped = raster[y_min:y_max, x_min:x_max]
    
    # Calculate actual bbox of cropped area
    actual_west = r_west + (x_min / width) * (r_east - r_west)
    actual_east = r_west + (x_max / width) * (r_east - r_west)
    actual_north = r_north - (y_min / height) * (r_north - r_south)
    actual_south = r_north - (y_max / height) * (r_north - r_south)
    
    new_bbox = [actual_west, actual_south, actual_east, actual_north]
    
    logger.info(f"Cropped raster from {raster.shape} to {cropped.shape}")
    return cropped, new_bbox


def resample_to_target_resolution(
    raster: np.ndarray,
    current_resolution: float,
    target_resolution: float = 1000  # meters
) -> np.ndarray:
    """
    Resample raster to target resolution
    
    Args:
        raster: Input raster array
        current_resolution: Current resolution in meters
        target_resolution: Target resolution in meters
        
    Returns:
        Resampled raster
    """
    if current_resolution == target_resolution:
        return raster
    
    scale_factor = current_resolution / target_resolution
    
    if scale_factor == 1.0:
        return raster
    
    # Use scipy zoom for resampling
    resampled = ndimage.zoom(raster, scale_factor, order=1)  # bilinear
    
    logger.info(f"Resampled from {current_resolution}m to {target_resolution}m: {raster.shape} -> {resampled.shape}")
    return resampled
