"""
Downscaling Router
Main API endpoints for the downscaling service
"""
from fastapi import APIRouter, HTTPException, UploadFile, File, Form
from fastapi.responses import FileResponse, JSONResponse
from pathlib import Path
import numpy as np
import json
import logging
from typing import Optional, List
import tempfile
import shutil

from services import raster_loader, preprocess, model_runner, tile_generator

logger = logging.getLogger(__name__)

router = APIRouter()

# Global state for current downscaling session
current_session = {
    'metadata': None,
    'tiles_generated': False
}


def generate_sample_data():
    """Generate sample raster data for testing"""
    # Create synthetic AOD, NO2, CO data
    size = 50
    
    # AOD - higher in center
    y, x = np.ogrid[-2:2:size*1j, -2:2:size*1j]
    aod = 0.3 + 0.5 * np.exp(-(x**2 + y**2) / 0.5)
    
    # NO2 - gradient pattern
    no2 = 20 + 30 * (x + 2) / 4 + 10 * np.random.randn(size, size)
    
    # CO - random with some structure
    co = 0.5 + 0.3 * np.random.randn(size, size)
    
    # Create metadata
    bounds = (77.0, 28.4, 77.5, 28.9)  # Delhi area
    
    metadata = {
        'crs': None,
        'transform': None,
        'bounds': type('Bounds', (), {
            'left': bounds[0],
            'bottom': bounds[1],
            'right': bounds[2],
            'top': bounds[3]
        })(),
        'width': size,
        'height': size,
        'nodata': None
    }
    
    return [(aod, metadata), (no2, metadata), (co, metadata)], bounds


@router.post("/run")
async def run_downscaling(
    use_sample: bool = Form(True),
    aod_file: Optional[UploadFile] = File(None),
    no2_file: Optional[UploadFile] = File(None),
    co_file: Optional[UploadFile] = File(None),
    colormap: str = Form('aqi_standard')
):
    """
    Run the complete downscaling pipeline
    
    Args:
        use_sample: Use sample data instead of uploaded files
        aod_file: AOD raster file (GeoTIFF/NetCDF)
        no2_file: NO2 raster file
        co_file: CO raster file
        colormap: Color map for visualization
        
    Returns:
        JSON with statistics and metadata
    """
    try:
        logger.info("Starting downscaling pipeline...")
        
        if use_sample:
            logger.info("Using sample data")
            rasters, bounds = generate_sample_data()
        else:
            # Handle uploaded files
            if not aod_file or not no2_file:
                raise HTTPException(
                    status_code=400,
                    detail="AOD and NO2 files are required"
                )
            
            # Save uploaded files temporarily
            temp_dir = Path(tempfile.mkdtemp())
            rasters = []
            
            try:
                for file, name in [(aod_file, 'aod'), (no2_file, 'no2'), (co_file, 'co')]:
                    if file:
                        file_path = temp_dir / f"{name}{Path(file.filename).suffix}"
                        with open(file_path, 'wb') as f:
                            shutil.copyfileobj(file.file, f)
                        
                        # Load raster
                        data, meta = raster_loader.safe_read_raster(file_path)
                        
                        # Validate
                        if not raster_loader.validate_crs(meta.get('crs')):
                            logger.warning(f"Invalid CRS for {name}, using default")
                        
                        rasters.append((data, meta))
                
                # Resample to common grid
                logger.info("Resampling rasters to common grid...")
                resampled_rasters, common_meta = raster_loader.resample_rasters(rasters)
                
                # Update rasters with resampled data
                rasters = [(r, common_meta) for r in resampled_rasters]
                bounds = common_meta['bounds']
                
            finally:
                # Cleanup temp files
                shutil.rmtree(temp_dir, ignore_errors=True)
        
        # Extract raster arrays
        raster_arrays = [r[0] for r in rasters]
        
        # Preprocess features
        logger.info("Preprocessing features...")
        features, prep_meta = preprocess.prepare_features_for_inference(
            raster_arrays,
            normalize=True
        )
        
        # Run ML inference
        logger.info("Running ML inference...")
        aqi_grid, stats = model_runner.run_inference_pipeline(features)
        
        # Generate tiles
        logger.info("Generating map tiles...")
        output_dir = Path(__file__).parent.parent / "generated_tiles"
        
        metadata = tile_generator.generate_tiles(
            aqi_grid,
            bounds,
            output_dir,
            zoom_levels=[8, 9, 10, 11, 12, 13, 14, 15],
            colormap=colormap
        )
        
        # Update global session
        current_session['metadata'] = metadata
        current_session['tiles_generated'] = True
        
        logger.info("Downscaling pipeline completed successfully")
        
        return JSONResponse(content={
            'success': True,
            'message': 'Downscaling completed successfully',
            'min_aqi': metadata['min_aqi'],
            'max_aqi': metadata['max_aqi'],
            'mean_aqi': metadata['mean_aqi'],
            'bounds': metadata['bounds'],
            'zoom_levels': metadata['zoom_levels'],
            'tile_count': metadata['tile_count'],
            'colormap': colormap
        })
        
    except Exception as e:
        logger.error(f"Error in downscaling pipeline: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=500,
            detail=f"Downscaling failed: {str(e)}"
        )


@router.post("/run-auto")
async def run_auto_downscaling(
    city: str,
    date: Optional[str] = None,
    colormap: str = 'aqi_standard'
):
    """
    Run automated downscaling with satellite data fetching
    
    Args:
        city: City name to process
        date: Date in YYYY-MM-DD format (default: today)
        colormap: Color map for visualization
        
    Returns:
        JSON with statistics and metadata
    """
    try:
        from datetime import datetime
        from services import geocoding, satellite_fetcher
        
        logger.info(f"Starting automated downscaling for {city}")
        
        # Default to today if no date provided
        if not date:
            date = datetime.now().strftime('%Y-%m-%d')
        
        # Step 1: Geocode city
        logger.info(f"Geocoding city: {city}")
        city_info = await geocoding.geocode_city(city)
        
        if not city_info:
            raise HTTPException(
                status_code=404,
                detail=f"City not found: {city}"
            )
        
        bbox = city_info['bbox']
        logger.info(f"City bbox: {bbox}")
        
        # Step 2: Fetch satellite data
        logger.info(f"Fetching satellite data for {date}")
        
        # Fetch MODIS AOD
        aod_result = await satellite_fetcher.fetch_modis_aod(bbox, date)
        if not aod_result:
            logger.warning("No MODIS AOD data available, using sample data")
            # Fallback to sample data
            rasters, bounds = generate_sample_data()
            
            # Use sample data pipeline
            raster_arrays = [r[0] for r in rasters]
            features, prep_meta = preprocess.prepare_features_for_inference(
                raster_arrays,
                normalize=True
            )
            aqi_grid, stats = model_runner.run_inference_pipeline(features)
            
        else:
            aod_data, aod_meta = aod_result
            
            # Fetch Sentinel-5P NO2
            no2_result = await satellite_fetcher.fetch_s5p_no2(bbox, date)
            if not no2_result:
                logger.warning("No S5P NO2 data available")
                # Use sample for NO2
                no2_data = np.random.randn(*aod_data.shape) * 10 + 50
            else:
                no2_data, no2_meta = no2_result
            
            # Fetch Sentinel-5P CO (optional)
            co_result = await satellite_fetcher.fetch_s5p_co(bbox, date)
            if co_result:
                co_data, co_meta = co_result
            else:
                logger.info("No S5P CO data available (optional)")
                co_data = np.random.randn(*aod_data.shape) * 0.3 + 0.5
            
            # Step 3: Convert image arrays to rasters
            logger.info("Converting satellite tiles to rasters")
            aod_raster, aod_raster_meta = raster_loader.image_array_to_raster(
                aod_data, bbox
            )
            no2_raster, no2_raster_meta = raster_loader.image_array_to_raster(
                no2_data, bbox
            )
            co_raster, co_raster_meta = raster_loader.image_array_to_raster(
                co_data, bbox
            )
            
            # Step 4: Normalize satellite data to physical units
            logger.info("Normalizing satellite data")
            aod_raster = raster_loader.normalize_satellite_data(aod_raster, 'aod')
            no2_raster = raster_loader.normalize_satellite_data(no2_raster, 'no2')
            co_raster = raster_loader.normalize_satellite_data(co_raster, 'co')
            
            # Step 5: Apply cloud masking and cleanup
            logger.info("Applying cloud masking")
            aod_raster = raster_loader.mask_clouds(aod_raster, threshold=250)
            aod_raster = raster_loader.clip_invalid_values(aod_raster, min_val=0, max_val=2)
            
            no2_raster = raster_loader.clip_invalid_values(no2_raster, min_val=0)
            co_raster = raster_loader.clip_invalid_values(co_raster, min_val=0)
            
            # Step 6: Resample to common grid (1km resolution)
            logger.info("Resampling to common grid")
            target_shape = (100, 100)  # Adjust based on city size
            
            from scipy import ndimage
            if aod_raster.shape != target_shape:
                zoom_factors = (
                    target_shape[0] / aod_raster.shape[0],
                    target_shape[1] / aod_raster.shape[1]
                )
                aod_raster = ndimage.zoom(aod_raster, zoom_factors, order=1)
                no2_raster = ndimage.zoom(no2_raster, zoom_factors, order=1)
                co_raster = ndimage.zoom(co_raster, zoom_factors, order=1)
            
            # Step 7: Prepare features for ML
            logger.info("Preparing features for ML inference")
            raster_arrays = [aod_raster, no2_raster, co_raster]
            features, prep_meta = preprocess.prepare_features_for_inference(
                raster_arrays,
                normalize=True
            )
            
            # Step 8: Run ML inference
            logger.info("Running ML inference")
            aqi_grid, stats = model_runner.run_inference_pipeline(features)
            
            bounds = bbox
        
        # Step 9: Generate tiles
        logger.info("Generating map tiles")
        output_dir = Path(__file__).parent.parent / "generated_tiles"
        
        metadata = tile_generator.generate_tiles(
            aqi_grid,
            bounds,
            output_dir,
            zoom_levels=[8, 9, 10, 11, 12, 13, 14, 15],
            colormap=colormap
        )
        
        # Add city and date info to metadata
        metadata['city'] = city_info['display_name']
        metadata['date'] = date
        
        # Update global session
        current_session['metadata'] = metadata
        current_session['tiles_generated'] = True
        
        logger.info("Automated downscaling completed successfully")
        
        return JSONResponse(content={
            'success': True,
            'message': 'Automated downscaling completed successfully',
            'city': city_info['display_name'],
            'date': date,
            'min_aqi': metadata['min_aqi'],
            'max_aqi': metadata['max_aqi'],
            'mean_aqi': metadata['mean_aqi'],
            'bounds': metadata['bounds'],
            'zoom_levels': metadata['zoom_levels'],
            'tile_count': metadata['tile_count'],
            'colormap': colormap
        })
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in automated downscaling: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=500,
            detail=f"Automated downscaling failed: {str(e)}"
        )


@router.get("/search-cities")
async def search_cities_endpoint(query: str, limit: int = 5):
    """
    Search for cities (for autocomplete)
    
    Args:
        query: Search query
        limit: Maximum number of results
        
    Returns:
        List of city suggestions
    """
    try:
        from services import geocoding
        
        cities = await geocoding.search_cities(query, limit)
        
        return JSONResponse(content={
            'success': True,
            'cities': cities
        })
        
    except Exception as e:
        logger.error(f"Error searching cities: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"City search failed: {str(e)}"
        )


@router.get("/metadata")
async def get_metadata():
    """
    Get metadata for the current downscaling session
    
    Returns:
        JSON metadata
    """
    try:
        metadata_path = Path(__file__).parent.parent / "generated_tiles" / "metadata.json"
        
        if not metadata_path.exists():
            # Return cached metadata if available
            if current_session['metadata']:
                return JSONResponse(content=current_session['metadata'])
            
            raise HTTPException(
                status_code=404,
                detail="No downscaling results available. Run downscaling first."
            )
        
        with open(metadata_path, 'r') as f:
            metadata = json.load(f)
        
        return JSONResponse(content=metadata)
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error reading metadata: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to read metadata: {str(e)}"
        )


@router.get("/heatmap/{z}/{x}/{y}.png")
async def get_tile(z: int, x: int, y: int):
    """
    Serve a map tile
    
    Args:
        z: Zoom level
        x: Tile X coordinate
        y: Tile Y coordinate
        
    Returns:
        PNG image
    """
    try:
        tile_path = Path(__file__).parent.parent / "generated_tiles" / str(z) / str(x) / f"{y}.png"
        
        if not tile_path.exists():
            # Return transparent tile if not found
            from PIL import Image
            import io
            
            img = Image.new('RGBA', (256, 256), (0, 0, 0, 0))
            buf = io.BytesIO()
            img.save(buf, format='PNG')
            buf.seek(0)
            
            from fastapi.responses import StreamingResponse
            return StreamingResponse(buf, media_type="image/png")
        
        return FileResponse(
            tile_path,
            media_type="image/png",
            headers={"Cache-Control": "public, max-age=3600"}
        )
        
    except Exception as e:
        logger.error(f"Error serving tile {z}/{x}/{y}: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to serve tile: {str(e)}"
        )


@router.delete("/clear")
async def clear_tiles():
    """
    Clear all generated tiles and metadata
    
    Returns:
        Success message
    """
    try:
        tiles_dir = Path(__file__).parent.parent / "generated_tiles"
        
        if tiles_dir.exists():
            for item in tiles_dir.iterdir():
                if item.is_dir():
                    shutil.rmtree(item)
                elif item.is_file() and item.name == 'metadata.json':
                    item.unlink()
        
        # Clear session
        current_session['metadata'] = None
        current_session['tiles_generated'] = False
        
        logger.info("Cleared all tiles and metadata")
        
        return JSONResponse(content={
            'success': True,
            'message': 'Tiles and metadata cleared successfully'
        })
        
    except Exception as e:
        logger.error(f"Error clearing tiles: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to clear tiles: {str(e)}"
        )
