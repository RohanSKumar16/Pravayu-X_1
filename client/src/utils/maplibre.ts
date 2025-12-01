/**
 * MapLibre GL utilities with premium blue theme
 */

import maplibregl from 'maplibre-gl';

/**
 * Premium blue-themed map style for PraVayu-X
 */
export function getPremiumBlueStyle(): any {
    return {
        version: 8,
        name: 'PraVayu-X Premium Blue',
        sources: {
            'osm-tiles': {
                type: 'raster',
                tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
                tileSize: 256,
                attribution: '© OpenStreetMap contributors'
            }
        },
        layers: [
            {
                id: 'background',
                type: 'background',
                paint: {
                    'background-color': '#0a1929' // Deep blue background
                }
            },
            {
                id: 'osm-base',
                type: 'raster',
                source: 'osm-tiles',
                minzoom: 0,
                maxzoom: 19,
                paint: {
                    'raster-opacity': 0.85,
                    'raster-brightness-min': 0.3,
                    'raster-brightness-max': 0.7,
                    'raster-saturation': -0.3,
                    'raster-hue-rotate': 200 // Blue tint
                }
            }
        ]
    };
}

/**
 * Create MapLibre map with premium blue theme
 */
export function createMap(
    container: HTMLElement,
    center: [number, number] = [77.2090, 28.6139], // Delhi
    zoom: number = 10
): maplibregl.Map {
    return new maplibregl.Map({
        container,
        style: getPremiumBlueStyle(),
        center,
        zoom,
        pitch: 0,
        bearing: 0,
        maxZoom: 18,
        minZoom: 2
    });
}

/**
 * Add navigation controls to map (zoom, compass, rotation, pitch)
 */
export function addNavigationControls(map: maplibregl.Map): void {
    // Navigation control (zoom, compass, pitch, rotation)
    map.addControl(
        new maplibregl.NavigationControl({
            showCompass: true,
            showZoom: true,
            visualizePitch: true
        }),
        'top-right'
    );

    // Scale bar control
    map.addControl(
        new maplibregl.ScaleControl({
            maxWidth: 100,
            unit: 'metric'
        }),
        'bottom-left'
    );

    // Attribution control (already added by default, but ensure it's positioned)
    map.addControl(
        new maplibregl.AttributionControl({
            compact: true
        }),
        'bottom-right'
    );
}

/**
 * Fit map to bounds
 */
export function fitBounds(
    map: maplibregl.Map,
    bounds: [number, number, number, number], // [west, south, east, north]
    padding: number = 50
): void {
    map.fitBounds(
        [
            [bounds[0], bounds[1]], // southwest
            [bounds[2], bounds[3]]  // northeast
        ],
        {
            padding,
            duration: 1000
        }
    );
}

/**
 * Add GeoJSON source to map
 */
export function addGeoJSONSource(
    map: maplibregl.Map,
    sourceId: string,
    data: any
): void {
    if (map.getSource(sourceId)) {
        (map.getSource(sourceId) as maplibregl.GeoJSONSource).setData(data);
    } else {
        map.addSource(sourceId, {
            type: 'geojson',
            data
        });
    }
}

/**
 * Add raster tile source to map
 */
export function addRasterSource(
    map: maplibregl.Map,
    sourceId: string,
    tiles: string[],
    minzoom: number = 0,
    maxzoom: number = 22
): void {
    if (!map.getSource(sourceId)) {
        map.addSource(sourceId, {
            type: 'raster',
            tiles,
            tileSize: 256,
            minzoom,
            maxzoom
        });
    }
}

/**
 * Add line layer to map
 */
export function addLineLayer(
    map: maplibregl.Map,
    layerId: string,
    sourceId: string,
    color: string,
    width: number = 4,
    opacity: number = 0.8
): void {
    if (!map.getLayer(layerId)) {
        map.addLayer({
            id: layerId,
            type: 'line',
            source: sourceId,
            paint: {
                'line-color': color,
                'line-width': width,
                'line-opacity': opacity
            }
        });
    }
}

/**
 * Add raster layer to map
 */
export function addRasterLayer(
    map: maplibregl.Map,
    layerId: string,
    sourceId: string,
    opacity: number = 0.7
): void {
    if (!map.getLayer(layerId)) {
        map.addLayer({
            id: layerId,
            type: 'raster',
            source: sourceId,
            paint: {
                'raster-opacity': opacity
            }
        });
    }
}

/**
 * Remove layer from map
 */
export function removeLayer(map: maplibregl.Map, layerId: string): void {
    if (map.getLayer(layerId)) {
        map.removeLayer(layerId);
    }
}

/**
 * Remove source from map
 */
export function removeSource(map: maplibregl.Map, sourceId: string): void {
    if (map.getSource(sourceId)) {
        map.removeSource(sourceId);
    }
}

/**
 * Toggle layer visibility
 */
export function toggleLayerVisibility(
    map: maplibregl.Map,
    layerId: string,
    visible: boolean
): void {
    if (map.getLayer(layerId)) {
        map.setLayoutProperty(
            layerId,
            'visibility',
            visible ? 'visible' : 'none'
        );
    }
}

/**
 * Update layer opacity
 */
export function updateLayerOpacity(
    map: maplibregl.Map,
    layerId: string,
    opacity: number
): void {
    if (map.getLayer(layerId)) {
        const layer = map.getLayer(layerId);
        if (layer?.type === 'raster') {
            map.setPaintProperty(layerId, 'raster-opacity', opacity);
        } else if (layer?.type === 'line') {
            map.setPaintProperty(layerId, 'line-opacity', opacity);
        }
    }
}

/**
 * Smooth flyTo with custom easing
 */
export function smoothFlyTo(
    map: maplibregl.Map,
    center: [number, number],
    zoom?: number,
    options?: {
        pitch?: number;
        bearing?: number;
        duration?: number;
    }
): void {
    map.flyTo({
        center,
        zoom: zoom ?? map.getZoom(),
        pitch: options?.pitch ?? 0,
        bearing: options?.bearing ?? 0,
        duration: options?.duration ?? 2000,
        essential: true,
        easing: (t) => t * (2 - t) // Ease out quad
    });
}

/**
 * Create marker with custom color
 */
export function createColoredMarker(
    color: string,
    scale: number = 1
): HTMLElement {
    const el = document.createElement('div');
    el.className = 'custom-marker';
    el.style.width = `${24 * scale}px`;
    el.style.height = `${24 * scale}px`;
    el.style.borderRadius = '50%';
    el.style.backgroundColor = color;
    el.style.border = '3px solid white';
    el.style.boxShadow = '0 2px 8px rgba(0,0,0,0.3)';
    el.style.cursor = 'pointer';
    el.style.transition = 'transform 0.2s';

    el.addEventListener('mouseenter', () => {
        el.style.transform = 'scale(1.2)';
    });

    el.addEventListener('mouseleave', () => {
        el.style.transform = 'scale(1)';
    });

    return el;
}

/**
 * Add GeoJSON source with clustering
 */
export function addClusteredSource(
    map: maplibregl.Map,
    sourceId: string,
    data: any,
    clusterRadius: number = 50
): void {
    if (map.getSource(sourceId)) {
        (map.getSource(sourceId) as maplibregl.GeoJSONSource).setData(data);
    } else {
        map.addSource(sourceId, {
            type: 'geojson',
            data,
            cluster: true,
            clusterMaxZoom: 14,
            clusterRadius
        });
    }
}

/**
 * Add cluster circle layer
 */
export function addClusterLayer(
    map: maplibregl.Map,
    layerId: string,
    sourceId: string
): void {
    if (!map.getLayer(layerId)) {
        map.addLayer({
            id: layerId,
            type: 'circle',
            source: sourceId,
            filter: ['has', 'point_count'],
            paint: {
                'circle-color': [
                    'step',
                    ['get', 'point_count'],
                    '#51bbd6',
                    10,
                    '#f1f075',
                    30,
                    '#f28cb1'
                ],
                'circle-radius': [
                    'step',
                    ['get', 'point_count'],
                    20,
                    10,
                    30,
                    30,
                    40
                ],
                'circle-stroke-width': 2,
                'circle-stroke-color': '#fff'
            }
        });
    }
}

/**
 * Add cluster count layer
 */
export function addClusterCountLayer(
    map: maplibregl.Map,
    layerId: string,
    sourceId: string
): void {
    if (!map.getLayer(layerId)) {
        map.addLayer({
            id: layerId,
            type: 'symbol',
            source: sourceId,
            filter: ['has', 'point_count'],
            layout: {
                'text-field': '{point_count_abbreviated}',
                'text-font': ['Open Sans Bold', 'Arial Unicode MS Bold'],
                'text-size': 12
            },
            paint: {
                'text-color': '#ffffff'
            }
        });
    }
}

/**
 * Get map bounds as bbox array
 */
export function getMapBounds(map: maplibregl.Map): [number, number, number, number] {
    const bounds = map.getBounds();
    return [
        bounds.getWest(),
        bounds.getSouth(),
        bounds.getEast(),
        bounds.getNorth()
    ];
}

/**
 * Check if layer exists
 */
export function layerExists(map: maplibregl.Map, layerId: string): boolean {
    return !!map.getLayer(layerId);
}

/**
 * Check if source exists
 */
export function sourceExists(map: maplibregl.Map, sourceId: string): boolean {
    return !!map.getSource(sourceId);
}

/**
 * Remove layer and source safely
 */
export function removeLayerAndSource(
    map: maplibregl.Map,
    layerId: string,
    sourceId: string
): void {
    if (layerExists(map, layerId)) {
        map.removeLayer(layerId);
    }
    if (sourceExists(map, sourceId)) {
        map.removeSource(sourceId);
    }
}
