"""
Geocoding Service
Handles city name to coordinates conversion using Nominatim (OpenStreetMap)
"""
import httpx
import logging
from typing import Optional, List, Dict
from urllib.parse import quote

logger = logging.getLogger(__name__)

NOMINATIM_BASE_URL = "https://nominatim.openstreetmap.org"
USER_AGENT = "PraVayu-X/1.0 (Air Quality Downscaling)"


async def geocode_city(city_name: str) -> Optional[Dict]:
    """
    Convert city name to coordinates and bounding box using Nominatim
    
    Args:
        city_name: Name of the city to geocode
        
    Returns:
        Dictionary with lat, lon, bbox, and display_name
        None if city not found
    """
    try:
        encoded_city = quote(city_name)
        url = f"{NOMINATIM_BASE_URL}/search"
        
        params = {
            'q': city_name,
            'format': 'json',
            'limit': 1,
            'addressdetails': 1
        }
        
        headers = {
            'User-Agent': USER_AGENT
        }
        
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(url, params=params, headers=headers)
            response.raise_for_status()
            
            results = response.json()
            
            if not results:
                logger.warning(f"City not found: {city_name}")
                return None
            
            result = results[0]
            
            # Extract bounding box
            bbox = result.get('boundingbox', [])
            if len(bbox) != 4:
                logger.error(f"Invalid bounding box for {city_name}")
                return None
            
            # Nominatim returns [south, north, west, east]
            # We need [west, south, east, north]
            south, north, west, east = map(float, bbox)
            
            return {
                'lat': float(result['lat']),
                'lon': float(result['lon']),
                'bbox': [west, south, east, north],  # [west, south, east, north]
                'display_name': result.get('display_name', city_name),
                'osm_type': result.get('osm_type'),
                'osm_id': result.get('osm_id')
            }
            
    except httpx.HTTPError as e:
        logger.error(f"HTTP error geocoding {city_name}: {str(e)}")
        return None
    except Exception as e:
        logger.error(f"Error geocoding {city_name}: {str(e)}", exc_info=True)
        return None


async def search_cities(query: str, limit: int = 5) -> List[Dict]:
    """
    Search for cities matching query (for autocomplete)
    
    Args:
        query: Search query
        limit: Maximum number of results
        
    Returns:
        List of city suggestions with name, lat, lon, country
    """
    try:
        if len(query) < 2:
            return []
        
        url = f"{NOMINATIM_BASE_URL}/search"
        
        params = {
            'q': query,
            'format': 'json',
            'limit': limit,
            'addressdetails': 1,
            'featuretype': 'city'
        }
        
        headers = {
            'User-Agent': USER_AGENT
        }
        
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(url, params=params, headers=headers)
            response.raise_for_status()
            
            results = response.json()
            
            cities = []
            for result in results:
                address = result.get('address', {})
                
                # Extract city name
                city_name = (
                    address.get('city') or 
                    address.get('town') or 
                    address.get('village') or
                    result.get('name')
                )
                
                if not city_name:
                    continue
                
                country = address.get('country', '')
                state = address.get('state', '')
                
                # Build display name
                display_parts = [city_name]
                if state:
                    display_parts.append(state)
                if country:
                    display_parts.append(country)
                
                cities.append({
                    'name': city_name,
                    'display_name': ', '.join(display_parts),
                    'lat': float(result['lat']),
                    'lon': float(result['lon']),
                    'country': country,
                    'state': state
                })
            
            return cities
            
    except httpx.HTTPError as e:
        logger.error(f"HTTP error searching cities: {str(e)}")
        return []
    except Exception as e:
        logger.error(f"Error searching cities: {str(e)}", exc_info=True)
        return []


def bbox_to_tile_range(bbox: List[float], zoom: int) -> Dict:
    """
    Convert bounding box to tile range for given zoom level
    
    Args:
        bbox: [west, south, east, north] in degrees
        zoom: Zoom level
        
    Returns:
        Dictionary with min_x, max_x, min_y, max_y tile coordinates
    """
    import math
    
    west, south, east, north = bbox
    
    def lon_to_tile_x(lon, zoom):
        return int((lon + 180.0) / 360.0 * (1 << zoom))
    
    def lat_to_tile_y(lat, zoom):
        lat_rad = math.radians(lat)
        return int((1.0 - math.asinh(math.tan(lat_rad)) / math.pi) / 2.0 * (1 << zoom))
    
    min_x = lon_to_tile_x(west, zoom)
    max_x = lon_to_tile_x(east, zoom)
    min_y = lat_to_tile_y(north, zoom)  # Note: Y is inverted
    max_y = lat_to_tile_y(south, zoom)
    
    return {
        'min_x': min_x,
        'max_x': max_x,
        'min_y': min_y,
        'max_y': max_y,
        'zoom': zoom
    }
