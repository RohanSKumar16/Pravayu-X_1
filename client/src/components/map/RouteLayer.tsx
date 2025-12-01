/**
 * Route Layer Component
 * Displays route polylines with AQI-based coloring
 */

import { useEffect } from "react";
import maplibregl from "maplibre-gl";
import { addGeoJSONSource, addLineLayer, removeLayer, removeSource } from "@/utils/maplibre";
import { getExposureLevel } from "@/utils/aqi";

export interface RouteData {
    type: "safe" | "moderate" | "dangerous";
    coordinates: [number, number][];
    distance: number; // meters
    duration: number; // seconds
    exposureScore: number; // average AQI
    polyline?: string;
}

interface RouteLayerProps {
    map: maplibregl.Map | null;
    routes: RouteData[];
    selectedRoute?: number;
    onRouteClick?: (index: number) => void;
}

export default function RouteLayer({
    map,
    routes,
    selectedRoute,
    onRouteClick
}: RouteLayerProps) {

    useEffect(() => {
        if (!map || routes.length === 0) {
            // Clean up existing routes
            for (let i = 0; i < 3; i++) {
                removeLayer(map!, `route-layer-${i}`);
                removeSource(map!, `route-source-${i}`);
            }
            return;
        }

        // Add each route as a separate layer
        routes.forEach((route, index) => {
            const sourceId = `route-source-${index}`;
            const layerId = `route-layer-${index}`;

            // Get color based on exposure score
            const exposure = getExposureLevel(route.exposureScore);
            const isSelected = selectedRoute === index;

            // Create GeoJSON
            const geojson = {
                type: "FeatureCollection" as const,
                features: [
                    {
                        type: "Feature" as const,
                        geometry: {
                            type: "LineString" as const,
                            coordinates: route.coordinates
                        },
                        properties: {
                            type: route.type,
                            exposure: route.exposureScore,
                            distance: route.distance,
                            duration: route.duration
                        }
                    }
                ]
            };

            // Add source
            addGeoJSONSource(map, sourceId, geojson);

            // Remove existing layer if present
            if (map.getLayer(layerId)) {
                map.removeLayer(layerId);
            }

            // Add line layer
            addLineLayer(
                map,
                layerId,
                sourceId,
                exposure.color,
                isSelected ? 6 : 4,
                isSelected ? 0.9 : 0.7
            );

            // Add click handler (using any to bypass type issues)
            if (onRouteClick) {
                const clickHandler = () => onRouteClick(index);
                const mouseEnterHandler = () => { map.getCanvas().style.cursor = "pointer"; };
                const mouseLeaveHandler = () => { map.getCanvas().style.cursor = ""; };

                (map as any).on("click", layerId, clickHandler);
                (map as any).on("mouseenter", layerId, mouseEnterHandler);
                (map as any).on("mouseleave", layerId, mouseLeaveHandler);
            }
        });

        // Fit bounds to show all routes
        if (routes.length > 0 && routes[0].coordinates.length > 0) {
            const bounds = new maplibregl.LngLatBounds();
            routes.forEach(route => {
                route.coordinates.forEach(coord => bounds.extend(coord));
            });
            map.fitBounds(bounds, { padding: 80, duration: 1000 });
        }

        // Cleanup
        return () => {
            routes.forEach((_, index) => {
                const layerId = `route-layer-${index}`;
                if (map && onRouteClick) {
                    (map as any).off("click", layerId);
                    (map as any).off("mouseenter", layerId);
                    (map as any).off("mouseleave", layerId);
                }
                removeLayer(map!, layerId);
                removeSource(map!, `route-source-${index}`);
            });
        };
    }, [map, routes, selectedRoute, onRouteClick]);

    // Update selected route styling
    useEffect(() => {
        if (!map) return;

        routes.forEach((route, index) => {
            const layerId = `route-layer-${index}`;
            if (map.getLayer(layerId)) {
                const isSelected = selectedRoute === index;
                map.setPaintProperty(layerId, "line-width", isSelected ? 6 : 4);
                map.setPaintProperty(layerId, "line-opacity", isSelected ? 0.9 : 0.7);
            }
        });
    }, [map, selectedRoute, routes]);

    return null;
}
