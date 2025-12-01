"""
Tile Generator Service
Convert AQI grid to Web-Mercator PNG tiles for map visualization
"""
import numpy as np
from PIL import Image
import json
from pathlib import Path
import logging
from typing import Tuple, Dict, List
import math

logger = logging.getLogger(__name__)


# Color maps for AQI visualization
COLOR_MAPS = {
    'viridis': [
        (68, 1, 84), (72, 40, 120), (62, 73, 137), (49, 104, 142),
        (38, 130, 142), (31, 158, 137), (53, 183, 121), (110, 206, 88),
        (181, 222, 43), (253, 231, 37)
    ],
    'inferno': [
        (0, 0, 4), (40, 11, 84), (101, 21, 110), (159, 42, 99),
        (212, 72, 66), (245, 125, 21), (250, 193, 39), (252, 255, 164)
    ],
    'turbo': [
        (48, 18, 59), (62, 73, 137), (33, 145, 140), (94, 201, 98),
        (253, 231, 37), (252, 166, 54), (239, 71, 111), (122, 4, 3)
    ],
    'plasma': [
        (13, 8, 135), (84, 2, 163), (139, 10, 165), (185, 50, 137),
        (219, 92, 104), (244, 136, 73), (254, 188, 43), (240, 249, 33)
    ],
    'aqi_standard': [
        (0, 228, 0),      # Good (0-50)
        (255, 255, 0),    # Moderate (51-100)
        (255, 126, 0),    # Unhealthy for Sensitive (101-150)
        (255, 0, 0),      # Unhealthy (151-200)
        (143, 63, 151),   # Very Unhealthy (201-300)
        (126, 0, 35)      # Hazardous (301+)
    ]
}


def get_aqi_color(aqi_value: float, colormap: str = 'aqi_standard') -> Tuple[int, int, int]:
    """
    Map AQI value to RGB color
    
    Args:
        aqi_value: AQI value (0-500)
        colormap: Color map name
        
    Returns:
        RGB tuple (0-255)
    """
    if colormap == 'aqi_standard':
        # Standard AQI color categories
        if aqi_value <= 50:
            return (0, 228, 0)  # Good - Green
        elif aqi_value <= 100:
            return (255, 255, 0)  # Moderate - Yellow
        elif aqi_value <= 150:
            return (255, 126, 0)  # Unhealthy for Sensitive - Orange
        elif aqi_value <= 200:
            return (255, 0, 0)  # Unhealthy - Red
        elif aqi_value <= 300:
            return (143, 63, 151)  # Very Unhealthy - Purple
        else:
            return (126, 0, 35)  # Hazardous - Maroon
    else:
        # Gradient color maps
        colors = COLOR_MAPS.get(colormap, COLOR_MAPS['viridis'])
        
        # Normalize AQI to 0-1 range
        normalized = min(max(aqi_value / 500.0, 0), 1)
        
        # Interpolate between colors
        idx = normalized * (len(colors) - 1)
        idx_low = int(idx)
        idx_high = min(idx_low + 1, len(colors) - 1)
        
        # Linear interpolation
        t = idx - idx_low
        color_low = colors[idx_low]
        color_high = colors[idx_high]
        
        r = int(color_low[0] * (1 - t) + color_high[0] * t)
        g = int(color_low[1] * (1 - t) + color_high[1] * t)
        b = int(color_low[2] * (1 - t) + color_high[2] * t)
        
        return (r, g, b)


def latlon_to_tile(lat: float, lon: float, zoom: int) -> Tuple[int, int]:
    """
    Convert lat/lon to tile coordinates at given zoom level
    
    Args:
        lat: Latitude
        lon: Longitude
        zoom: Zoom level
        
    Returns:
        Tuple of (tile_x, tile_y)
    """
    n = 2 ** zoom
    x = int((lon + 180) / 360 * n)
    lat_rad = math.radians(lat)
    y = int((1 - math.log(math.tan(lat_rad) + 1 / math.cos(lat_rad)) / math.pi) / 2 * n)
    return (x, y)


def tile_to_latlon(x: int, y: int, zoom: int) -> Tuple[float, float, float, float]:
    """
    Convert tile coordinates to lat/lon bounds
    
    Args:
        x: Tile X
        y: Tile Y
        zoom: Zoom level
        
    Returns:
        Tuple of (west, south, east, north)
    """
    n = 2 ** zoom
    lon_min = x / n * 360 - 180
    lon_max = (x + 1) / n * 360 - 180
    
    lat_max_rad = math.atan(math.sinh(math.pi * (1 - 2 * y / n)))
    lat_min_rad = math.atan(math.sinh(math.pi * (1 - 2 * (y + 1) / n)))
    
    lat_max = math.degrees(lat_max_rad)
    lat_min = math.degrees(lat_min_rad)
    
    return (lon_min, lat_min, lon_max, lat_max)


def generate_tile_from_grid(
    aqi_grid: np.ndarray,
    bounds: Tuple[float, float, float, float],
    tile_x: int,
    tile_y: int,
    zoom: int,
    colormap: str = 'aqi_standard',
    tile_size: int = 256
) -> Image.Image:
    """
    Generate a single PNG tile from AQI grid
    
    Args:
        aqi_grid: 2D AQI array
        bounds: Grid bounds (min_lon, min_lat, max_lon, max_lat)
        tile_x: Tile X coordinate
        tile_y: Tile Y coordinate
        zoom: Zoom level
        colormap: Color map to use
        tile_size: Tile size in pixels
        
    Returns:
        PIL Image object
    """
    # Get tile bounds
    tile_bounds = tile_to_latlon(tile_x, tile_y, zoom)
    
    # Check if tile intersects with grid bounds
    grid_min_lon, grid_min_lat, grid_max_lon, grid_max_lat = bounds
    tile_min_lon, tile_min_lat, tile_max_lon, tile_max_lat = tile_bounds
    
    if (tile_max_lon < grid_min_lon or tile_min_lon > grid_max_lon or
        tile_max_lat < grid_min_lat or tile_min_lat > grid_max_lat):
        # No intersection - return transparent tile
        return Image.new('RGBA', (tile_size, tile_size), (0, 0, 0, 0))
    
    # Calculate which part of the grid to sample
    grid_height, grid_width = aqi_grid.shape
    
    # Map tile bounds to grid indices
    x_start = int((tile_min_lon - grid_min_lon) / (grid_max_lon - grid_min_lon) * grid_width)
    x_end = int((tile_max_lon - grid_min_lon) / (grid_max_lon - grid_min_lon) * grid_width)
    y_start = int((grid_max_lat - tile_max_lat) / (grid_max_lat - grid_min_lat) * grid_height)
    y_end = int((grid_max_lat - tile_min_lat) / (grid_max_lat - grid_min_lat) * grid_height)
    
    # Clamp to grid bounds
    x_start = max(0, min(x_start, grid_width - 1))
    x_end = max(0, min(x_end, grid_width))
    y_start = max(0, min(y_start, grid_height - 1))
    y_end = max(0, min(y_end, grid_height))
    
    if x_end <= x_start or y_end <= y_start:
        return Image.new('RGBA', (tile_size, tile_size), (0, 0, 0, 0))
    
    # Extract relevant portion of grid
    grid_subset = aqi_grid[y_start:y_end, x_start:x_end]
    
    # Resize to tile size
    from PIL import Image as PILImage
    grid_img = PILImage.fromarray(grid_subset.astype(np.float32), mode='F')
    grid_resized = grid_img.resize((tile_size, tile_size), PILImage.BILINEAR)
    grid_resized_array = np.array(grid_resized)
    
    # Create RGBA image
    tile_img = Image.new('RGBA', (tile_size, tile_size))
    pixels = tile_img.load()
    
    for i in range(tile_size):
        for j in range(tile_size):
            aqi_val = grid_resized_array[i, j]
            if not np.isnan(aqi_val) and aqi_val > 0:
                r, g, b = get_aqi_color(aqi_val, colormap)
                alpha = 180  # Semi-transparent
                pixels[j, i] = (r, g, b, alpha)
            else:
                pixels[j, i] = (0, 0, 0, 0)  # Transparent
    
    return tile_img


def generate_tiles(
    aqi_grid: np.ndarray,
    bounds: Tuple[float, float, float, float],
    output_dir: Path,
    zoom_levels: List[int] = [8, 9, 10, 11, 12, 13, 14, 15],
    colormap: str = 'aqi_standard'
) -> Dict:
    """
    Generate all tiles for the AQI grid
    
    Args:
        aqi_grid: 2D AQI array
        bounds: Grid bounds (min_lon, min_lat, max_lon, max_lat)
        output_dir: Output directory for tiles
        zoom_levels: List of zoom levels to generate
        colormap: Color map to use
        
    Returns:
        Metadata dictionary
    """
    output_dir = Path(output_dir)
    output_dir.mkdir(parents=True, exist_ok=True)
    
    # Clear existing tiles
    for item in output_dir.glob('*'):
        if item.is_dir():
            import shutil
            shutil.rmtree(item)
    
    min_lon, min_lat, max_lon, max_lat = bounds
    
    tile_count = 0
    
    for zoom in zoom_levels:
        # Calculate tile range for this zoom level
        x_min, y_max = latlon_to_tile(max_lat, min_lon, zoom)
        x_max, y_min = latlon_to_tile(min_lat, max_lon, zoom)
        
        # Create zoom directory
        zoom_dir = output_dir / str(zoom)
        zoom_dir.mkdir(exist_ok=True)
        
        for x in range(x_min, x_max + 1):
            x_dir = zoom_dir / str(x)
            x_dir.mkdir(exist_ok=True)
            
            for y in range(y_min, y_max + 1):
                # Generate tile
                tile_img = generate_tile_from_grid(
                    aqi_grid, bounds, x, y, zoom, colormap
                )
                
                # Save tile
                tile_path = x_dir / f"{y}.png"
                tile_img.save(tile_path, 'PNG')
                tile_count += 1
    
    # Generate metadata
    metadata = {
        'bounds': {
            'west': min_lon,
            'south': min_lat,
            'east': max_lon,
            'north': max_lat
        },
        'min_aqi': float(np.nanmin(aqi_grid)),
        'max_aqi': float(np.nanmax(aqi_grid)),
        'mean_aqi': float(np.nanmean(aqi_grid)),
        'zoom_levels': zoom_levels,
        'tile_count': tile_count,
        'colormap': colormap
    }
    
    # Save metadata
    metadata_path = output_dir / 'metadata.json'
    with open(metadata_path, 'w') as f:
        json.dump(metadata, f, indent=2)
    
    logger.info(f"Generated {tile_count} tiles across {len(zoom_levels)} zoom levels")
    logger.info(f"Metadata saved to {metadata_path}")
    
    return metadata
