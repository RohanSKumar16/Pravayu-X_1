"""
Satellite Data Fetcher
Fetches MODIS AOD and Sentinel-5P NO2/CO data from NASA GIBS
"""
import httpx
import numpy as np
from PIL import Image
import io
import logging
from typing import Optional, Tuple, List
from pathlib import Path
from datetime import datetime, timedelta
import asyncio

logger = logging.getLogger(__name__)

# NASA GIBS WMTS endpoints
GIBS_BASE_URL = "https://gibs.earthdata.nasa.gov/wmts/epsg3857/best"

# Layer configurations
LAYERS = {
    'modis_aod': {
        'name': 'MODIS_Terra_Aerosol',
        'tilematrixset': 'GoogleMapsCompatible_Level9',
        'format': 'image/png'
    },
    's5p_no2': {
        'name': 'Sentinel5P_L3_NO2_Mean',
        'tilematrixset': 'GoogleMapsCompatible_Level6',
        'format': 'image/png'
    },
    's5p_co': {
        'name': 'Sentinel5P_L3_CO_Mean',
        'tilematrixset': 'GoogleMapsCompatible_Level6',
        'format': 'image/png'
    }
}


async def download_tile(url: str, session: httpx.AsyncClient) -> Optional[np.ndarray]:
    """
    Download a single tile and convert to numpy array
    
    Args:
        url: Tile URL
        session: HTTP client session
        
    Returns:
        Numpy array of tile data or None if failed
    """
    try:
        response = await session.get(url, timeout=30.0)
        
        if response.status_code == 404:
            # Tile not available (common for sparse data)
            return None
        
        response.raise_for_status()
        
        # Convert to numpy array
        img = Image.open(io.BytesIO(response.content))
        arr = np.array(img)
        
        return arr
        
    except Exception as e:
        logger.debug(f"Failed to download tile {url}: {str(e)}")
        return None


async def fetch_layer_tiles(
    layer_key: str,
    bbox: List[float],
    date: str,
    zoom: int = 9,
    cache_dir: Optional[Path] = None
) -> Optional[np.ndarray]:
    """
    Fetch tiles for a specific layer and stitch them together
    
    Args:
        layer_key: Key from LAYERS dict ('modis_aod', 's5p_no2', 's5p_co')
        bbox: [west, south, east, north] in degrees
        date: Date string in YYYY-MM-DD format
        zoom: Zoom level for tiles
        cache_dir: Optional cache directory
        
    Returns:
        Stitched numpy array or None if failed
    """
    try:
        from .geocoding import bbox_to_tile_range
        
        layer_config = LAYERS[layer_key]
        
        # Calculate tile range
        tile_range = bbox_to_tile_range(bbox, zoom)
        
        # Build tile URLs
        tiles = []
        tile_coords = []
        
        async with httpx.AsyncClient() as session:
            tasks = []
            
            for y in range(tile_range['min_y'], tile_range['max_y'] + 1):
                for x in range(tile_range['min_x'], tile_range['max_x'] + 1):
                    url = (
                        f"{GIBS_BASE_URL}/{layer_config['name']}/default/{date}/"
                        f"{layer_config['tilematrixset']}/{zoom}/{y}/{x}.png"
                    )
                    
                    tasks.append(download_tile(url, session))
                    tile_coords.append((y, x))
            
            # Download all tiles concurrently
            tile_results = await asyncio.gather(*tasks)
        
        # Filter out None results
        valid_tiles = []
        valid_coords = []
        for tile, coord in zip(tile_results, tile_coords):
            if tile is not None:
                valid_tiles.append(tile)
                valid_coords.append(coord)
        
        if not valid_tiles:
            logger.warning(f"No tiles available for {layer_key} on {date}")
            return None
        
        # Stitch tiles together
        stitched = stitch_tiles(
            valid_tiles,
            valid_coords,
            tile_range
        )
        
        return stitched
        
    except Exception as e:
        logger.error(f"Error fetching {layer_key} tiles: {str(e)}", exc_info=True)
        return None


def stitch_tiles(
    tiles: List[np.ndarray],
    coords: List[Tuple[int, int]],
    tile_range: dict
) -> np.ndarray:
    """
    Stitch downloaded tiles into a single array
    
    Args:
        tiles: List of tile arrays
        coords: List of (y, x) coordinates for each tile
        tile_range: Dictionary with min_x, max_x, min_y, max_y
        
    Returns:
        Stitched numpy array
    """
    # Calculate output dimensions
    width = (tile_range['max_x'] - tile_range['min_x'] + 1) * 256
    height = (tile_range['max_y'] - tile_range['min_y'] + 1) * 256
    
    # Get number of channels from first tile
    if len(tiles[0].shape) == 3:
        channels = tiles[0].shape[2]
        output = np.zeros((height, width, channels), dtype=np.uint8)
    else:
        output = np.zeros((height, width), dtype=np.uint8)
    
    # Place each tile in the output array
    for tile, (y, x) in zip(tiles, coords):
        y_offset = (y - tile_range['min_y']) * 256
        x_offset = (x - tile_range['min_x']) * 256
        
        output[y_offset:y_offset+256, x_offset:x_offset+256] = tile
    
    return output


async def fetch_modis_aod(
    bbox: List[float],
    date: str,
    fallback_days: int = 3
) -> Optional[Tuple[np.ndarray, dict]]:
    """
    Fetch MODIS AOD data for given bounding box and date
    
    Args:
        bbox: [west, south, east, north] in degrees
        date: Date string in YYYY-MM-DD format
        fallback_days: Number of days to try if data not available
        
    Returns:
        Tuple of (data array, metadata) or None
    """
    try:
        # Try the requested date first
        data = await fetch_layer_tiles('modis_aod', bbox, date, zoom=9)
        
        if data is not None:
            metadata = {
                'layer': 'MODIS_AOD',
                'date': date,
                'bbox': bbox,
                'shape': data.shape
            }
            return data, metadata
        
        # Try fallback dates
        base_date = datetime.strptime(date, '%Y-%m-%d')
        for days_back in range(1, fallback_days + 1):
            fallback_date = base_date - timedelta(days=days_back)
            fallback_str = fallback_date.strftime('%Y-%m-%d')
            
            logger.info(f"Trying fallback date: {fallback_str}")
            data = await fetch_layer_tiles('modis_aod', bbox, fallback_str, zoom=9)
            
            if data is not None:
                metadata = {
                    'layer': 'MODIS_AOD',
                    'date': fallback_str,
                    'bbox': bbox,
                    'shape': data.shape,
                    'fallback': True
                }
                return data, metadata
        
        logger.warning(f"No MODIS AOD data available for {date} or fallback dates")
        return None
        
    except Exception as e:
        logger.error(f"Error fetching MODIS AOD: {str(e)}", exc_info=True)
        return None


async def fetch_s5p_no2(
    bbox: List[float],
    date: str,
    fallback_days: int = 3
) -> Optional[Tuple[np.ndarray, dict]]:
    """
    Fetch Sentinel-5P NO2 data for given bounding box and date
    
    Args:
        bbox: [west, south, east, north] in degrees
        date: Date string in YYYY-MM-DD format
        fallback_days: Number of days to try if data not available
        
    Returns:
        Tuple of (data array, metadata) or None
    """
    try:
        # Try the requested date first
        data = await fetch_layer_tiles('s5p_no2', bbox, date, zoom=6)
        
        if data is not None:
            metadata = {
                'layer': 'S5P_NO2',
                'date': date,
                'bbox': bbox,
                'shape': data.shape
            }
            return data, metadata
        
        # Try fallback dates
        base_date = datetime.strptime(date, '%Y-%m-%d')
        for days_back in range(1, fallback_days + 1):
            fallback_date = base_date - timedelta(days=days_back)
            fallback_str = fallback_date.strftime('%Y-%m-%d')
            
            logger.info(f"Trying fallback date for NO2: {fallback_str}")
            data = await fetch_layer_tiles('s5p_no2', bbox, fallback_str, zoom=6)
            
            if data is not None:
                metadata = {
                    'layer': 'S5P_NO2',
                    'date': fallback_str,
                    'bbox': bbox,
                    'shape': data.shape,
                    'fallback': True
                }
                return data, metadata
        
        logger.warning(f"No S5P NO2 data available for {date} or fallback dates")
        return None
        
    except Exception as e:
        logger.error(f"Error fetching S5P NO2: {str(e)}", exc_info=True)
        return None


async def fetch_s5p_co(
    bbox: List[float],
    date: str,
    fallback_days: int = 3
) -> Optional[Tuple[np.ndarray, dict]]:
    """
    Fetch Sentinel-5P CO data for given bounding box and date (optional)
    
    Args:
        bbox: [west, south, east, north] in degrees
        date: Date string in YYYY-MM-DD format
        fallback_days: Number of days to try if data not available
        
    Returns:
        Tuple of (data array, metadata) or None
    """
    try:
        # Try the requested date first
        data = await fetch_layer_tiles('s5p_co', bbox, date, zoom=6)
        
        if data is not None:
            metadata = {
                'layer': 'S5P_CO',
                'date': date,
                'bbox': bbox,
                'shape': data.shape
            }
            return data, metadata
        
        # Try fallback dates
        base_date = datetime.strptime(date, '%Y-%m-%d')
        for days_back in range(1, fallback_days + 1):
            fallback_date = base_date - timedelta(days=days_back)
            fallback_str = fallback_date.strftime('%Y-%m-%d')
            
            logger.info(f"Trying fallback date for CO: {fallback_str}")
            data = await fetch_layer_tiles('s5p_co', bbox, fallback_str, zoom=6)
            
            if data is not None:
                metadata = {
                    'layer': 'S5P_CO',
                    'date': fallback_str,
                    'bbox': bbox,
                    'shape': data.shape,
                    'fallback': True
                }
                return data, metadata
        
        logger.info(f"No S5P CO data available for {date} or fallback dates (optional)")
        return None
        
    except Exception as e:
        logger.error(f"Error fetching S5P CO: {str(e)}", exc_info=True)
        return None
