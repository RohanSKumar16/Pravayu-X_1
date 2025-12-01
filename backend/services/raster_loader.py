"""
Raster Loader Service (Pure Python - No Rasterio)
Handles image tile loading and conversion using PIL and NumPy
"""
import numpy as np
from PIL import Image
from pathlib import Path
import logging
from typing import Tuple, Optional, List
from scipy import ndimage
import io

logger = logging.getLogger(__name__)


def image_array_to_raster(
    image_array: np.ndarray,
    bbox: list,
    target_shape: Optional[Tuple[int, int]] = None
) -> Tuple[np.ndarray, dict]:
    """
    Convert image array (from satellite tiles) to raster with metadata
    
    Args:
        image_array: Numpy array from stitched tiles (H, W) or (H, W, C)
        bbox: [west, south, east, north] in degrees
        target_shape: Optional target shape for resampling
        
    Returns:
        Tuple of (raster data, metadata)
    """
    # Handle RGB/RGBA images - convert to single band
    if len(image_array.shape) == 3:
        # Take first channel or average
        if image_array.shape[2] == 4:  # RGBA
            # Use alpha channel to mask
            alpha = image_array[:, :, 3]
            rgb = image_array[:, :, :3]
            # Average RGB where alpha > 0
            data = np.mean(rgb, axis=2)
            data[alpha == 0] = np.nan
        else:  # RGB
            data = np.mean(image_array, axis=2)
    else:
        data = image_array.astype(float)
    
    # Resample if target shape specified
    if target_shape and data.shape != target_shape:
        zoom_factors = (
            target_shape[0] / data.shape[0],
            target_shape[1] / data.shape[1]
        )
        data = ndimage.zoom(data, zoom_factors, order=1)
    
    # Create metadata
    west, south, east, north = bbox
    height, width = data.shape
    
    metadata = {
        'bbox': bbox,
        'width': width,
        'height': height,
        'nodata': np.nan
    }
    
    logger.info(f"Converted image array to raster: {data.shape}")
    return data, metadata


def mask_clouds(raster: np.ndarray, threshold: float = 250) -> np.ndarray:
    """
    Apply simple cloud masking to raster data
    
    Args:
        raster: Input raster array
        threshold: Brightness threshold for cloud detection
        
    Returns:
        Masked raster with clouds set to NaN
    """
    masked = raster.copy()
    
    # Simple brightness-based cloud detection
    # High values (near 255 for uint8) are likely clouds
    cloud_mask = raster > threshold
    masked[cloud_mask] = np.nan
    
    n_clouds = cloud_mask.sum()
    if n_clouds > 0:
        logger.info(f"Masked {n_clouds} cloud pixels")
    
    return masked


def clip_invalid_values(
    raster: np.ndarray,
    min_val: Optional[float] = None,
    max_val: Optional[float] = None
) -> np.ndarray:
    """
    Clip invalid/extreme values from raster
    
    Args:
        raster: Input raster array
        min_val: Minimum valid value (None = no min)
        max_val: Maximum valid value (None = no max)
        
    Returns:
        Clipped raster
    """
    clipped = raster.copy()
    
    # Remove negative values (invalid for most satellite data)
    if min_val is not None:
        invalid_mask = clipped < min_val
        clipped[invalid_mask] = np.nan
        if invalid_mask.sum() > 0:
            logger.info(f"Clipped {invalid_mask.sum()} values below {min_val}")
    
    # Remove extreme values
    if max_val is not None:
        invalid_mask = clipped > max_val
        clipped[invalid_mask] = np.nan
        if invalid_mask.sum() > 0:
            logger.info(f"Clipped {invalid_mask.sum()} values above {max_val}")
    
    return clipped


def normalize_satellite_data(raster: np.ndarray, data_type: str) -> np.ndarray:
    """
    Normalize satellite data to physical units
    
    Args:
        raster: Input raster (usually 0-255 from PNG)
        data_type: Type of data ('aod', 'no2', 'co')
        
    Returns:
        Normalized raster in physical units
    """
    # Normalize from 0-255 to physical ranges
    normalized = raster.astype(float) / 255.0
    
    if data_type == 'aod':
        # AOD typically ranges 0-2
        normalized = normalized * 2.0
    elif data_type == 'no2':
        # NO2 in molecules/cm² (scale to reasonable range)
        normalized = normalized * 1e16
    elif data_type == 'co':
        # CO in molecules/cm² (scale to reasonable range)
        normalized = normalized * 1e18
    
    logger.info(f"Normalized {data_type} data: range [{np.nanmin(normalized):.2e}, {np.nanmax(normalized):.2e}]")
    return normalized


def resample_rasters_to_common_grid(
    rasters: List[np.ndarray],
    target_shape: Tuple[int, int]
) -> List[np.ndarray]:
    """
    Resample multiple rasters to a common grid shape
    
    Args:
        rasters: List of 2D numpy arrays
        target_shape: Target (height, width)
        
    Returns:
        List of resampled arrays
    """
    resampled = []
    
    for raster in rasters:
        if raster.shape == target_shape:
            resampled.append(raster)
        else:
            zoom_factors = (
                target_shape[0] / raster.shape[0],
                target_shape[1] / raster.shape[1]
            )
            resampled_raster = ndimage.zoom(raster, zoom_factors, order=1)
            resampled.append(resampled_raster)
    
    logger.info(f"Resampled {len(rasters)} rasters to common grid: {target_shape}")
    return resampled
