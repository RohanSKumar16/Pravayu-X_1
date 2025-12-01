/**
 * Heatmap Layer Component
 * Multi-source heatmap overlay for AQI visualization
 */

import { useEffect } from "react";
import maplibregl from "maplibre-gl";
import {
    addRasterSource,
    addRasterLayer,
    removeLayerAndSource,
    updateLayerOpacity
} from "@/utils/maplibre";

interface HeatmapLayerProps {
    map: maplibregl.Map | null;
    showDownscaling: boolean;
    showNASA: boolean;
    showSentinel: boolean;
    opacity: number;
}

export default function HeatmapLayer({
    map,
    showDownscaling,
    showNASA,
    showSentinel,
    opacity
}: HeatmapLayerProps) {
    // Downscaling heatmap from FastAPI
    useEffect(() => {
        if (!map) return;

        const sourceId = 'downscaling-tiles';
        const layerId = 'downscaling-layer';

        if (showDownscaling) {
            const tileUrl = `http://localhost:8000/api/downscale/heatmap/{z}/{x}/{y}.png`;

            addRasterSource(map, sourceId, [tileUrl], 8, 15);
            addRasterLayer(map, layerId, sourceId, opacity);
        } else {
            removeLayerAndSource(map, layerId, sourceId);
        }

        return () => {
            removeLayerAndSource(map, layerId, sourceId);
        };
    }, [map, showDownscaling]);

    // Update downscaling opacity
    useEffect(() => {
        if (!map || !showDownscaling) return;
        updateLayerOpacity(map, 'downscaling-layer', opacity);
    }, [map, opacity, showDownscaling]);

    // NASA GIBS MODIS AOD
    useEffect(() => {
        if (!map) return;

        const sourceId = 'nasa-modis-tiles';
        const layerId = 'nasa-modis-layer';

        if (showNASA) {
            // NASA GIBS MODIS Aerosol Optical Depth
            const tileUrl = `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/MODIS_Terra_Aerosol/default/{time}/{tilematrixset}{maxZoom}/{z}/{y}/{x}.png`;
            const today = new Date().toISOString().split('T')[0];
            const url = tileUrl
                .replace('{time}', today)
                .replace('{tilematrixset}', 'GoogleMapsCompatible_Level')
                .replace('{maxZoom}', '6');

            addRasterSource(map, sourceId, [url], 0, 6);
            addRasterLayer(map, layerId, sourceId, opacity * 0.6); // Slightly more transparent
        } else {
            removeLayerAndSource(map, layerId, sourceId);
        }

        return () => {
            removeLayerAndSource(map, layerId, sourceId);
        };
    }, [map, showNASA]);

    // Update NASA opacity
    useEffect(() => {
        if (!map || !showNASA) return;
        updateLayerOpacity(map, 'nasa-modis-layer', opacity * 0.6);
    }, [map, opacity, showNASA]);

    // Sentinel-5P NO2
    useEffect(() => {
        if (!map) return;

        const sourceId = 'sentinel-no2-tiles';
        const layerId = 'sentinel-no2-layer';

        if (showSentinel) {
            // Sentinel-5P NO2 from Google Earth Engine (example)
            // Note: This requires proper GEE setup. Using placeholder for now.
            const tileUrl = `https://earthengine.googleapis.com/v1alpha/projects/earthengine-legacy/maps/{mapid}/tiles/{z}/{x}/{y}`;

            // For production, you'd need to:
            // 1. Set up Google Earth Engine
            // 2. Generate map ID for Sentinel-5P NO2
            // 3. Replace placeholder URL

            // For now, we'll skip this layer as it requires GEE authentication
            console.log('Sentinel-5P layer requires Google Earth Engine setup');
        } else {
            removeLayerAndSource(map, layerId, sourceId);
        }

        return () => {
            removeLayerAndSource(map, layerId, sourceId);
        };
    }, [map, showSentinel]);

    return null; // This is a controller component, no UI
}
