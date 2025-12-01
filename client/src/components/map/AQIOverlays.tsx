/**
 * AQI Overlays Component
 * Manages heatmap and other AQI overlay layers
 */

import { useEffect } from "react";
import maplibregl from "maplibre-gl";
import { addRasterSource, addRasterLayer, removeLayer, removeSource, updateLayerOpacity } from "@/utils/maplibre";

interface AQIOverlaysProps {
    map: maplibregl.Map | null;
    showHeatmap: boolean;
    heatmapOpacity: number;
    heatmapUrl?: string;
}

export default function AQIOverlays({
    map,
    showHeatmap,
    heatmapOpacity,
    heatmapUrl = "http://localhost:8000/api/downscale/heatmap/{z}/{x}/{y}.png"
}: AQIOverlaysProps) {

    // Add/remove heatmap layer
    useEffect(() => {
        if (!map) return;

        const sourceId = "aqi-heatmap-source";
        const layerId = "aqi-heatmap-layer";

        if (showHeatmap) {
            // Add source if it doesn't exist
            if (!map.getSource(sourceId)) {
                addRasterSource(map, sourceId, [heatmapUrl], 8, 15);
            }

            // Add layer if it doesn't exist
            if (!map.getLayer(layerId)) {
                addRasterLayer(map, layerId, sourceId, heatmapOpacity);
            }
        } else {
            // Remove layer and source
            removeLayer(map, layerId);
            removeSource(map, sourceId);
        }

        return () => {
            removeLayer(map, layerId);
            removeSource(map, sourceId);
        };
    }, [map, showHeatmap, heatmapUrl]);

    // Update opacity
    useEffect(() => {
        if (!map || !showHeatmap) return;

        const layerId = "aqi-heatmap-layer";
        updateLayerOpacity(map, layerId, heatmapOpacity);
    }, [map, showHeatmap, heatmapOpacity]);

    return null;
}
