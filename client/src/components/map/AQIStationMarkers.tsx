/**
 * AQI Station Markers Component
 * Displays AQI monitoring stations with clustering
 */

import { useEffect, useState, useRef } from "react";
import maplibregl from "maplibre-gl";
import { createColoredMarker } from "@/utils/maplibre";
import { createRoot } from "react-dom/client";
import StationPopup, { type StationData } from "./StationPopup";

export type { StationData as AQIStation };

interface AQIStationMarkersProps {
    map: maplibregl.Map | null;
    stations: StationData[];
    onStationClick?: (station: StationData) => void;
}

export default function AQIStationMarkers({
    map,
    stations,
    onStationClick
}: AQIStationMarkersProps) {
    const markersRef = useRef<maplibregl.Marker[]>([]);
    const [selectedStation, setSelectedStation] = useState<StationData | null>(null);
    const popupRef = useRef<maplibregl.Popup | null>(null);

    useEffect(() => {
        if (!map || !stations || stations.length === 0) {
            // Clean up existing markers
            markersRef.current.forEach(marker => marker.remove());
            markersRef.current = [];
            return;
        }

        // Remove old markers
        markersRef.current.forEach(marker => marker.remove());
        markersRef.current = [];

        // Add new markers
        stations.forEach(station => {
            const el = createColoredMarker(station.color, 1);

            // Add AQI value to marker
            const aqiLabel = document.createElement('div');
            aqiLabel.style.position = 'absolute';
            aqiLabel.style.top = '50%';
            aqiLabel.style.left = '50%';
            aqiLabel.style.transform = 'translate(-50%, -50%)';
            aqiLabel.style.color = 'white';
            aqiLabel.style.fontSize = '10px';
            aqiLabel.style.fontWeight = 'bold';
            aqiLabel.style.pointerEvents = 'none';
            aqiLabel.textContent = Math.round(station.aqi).toString();
            el.appendChild(aqiLabel);

            const marker = new maplibregl.Marker({ element: el })
                .setLngLat([station.lon, station.lat])
                .addTo(map);

            // Click handler
            el.addEventListener('click', () => {
                setSelectedStation(station);
                onStationClick?.(station);

                // Create popup
                if (popupRef.current) {
                    popupRef.current.remove();
                }

                const popupContainer = document.createElement('div');
                const root = createRoot(popupContainer);

                const popup = new maplibregl.Popup({
                    closeButton: false,
                    closeOnClick: false,
                    offset: 25,
                    maxWidth: 'none'
                })
                    .setLngLat([station.lon, station.lat])
                    .setDOMContent(popupContainer)
                    .addTo(map);

                root.render(
                    <StationPopup
                        station={station}
                        onClose={() => {
                            popup.remove();
                            setSelectedStation(null);
                        }}
                    />
                );

                popupRef.current = popup;
            });

            markersRef.current.push(marker);
        });

        return () => {
            markersRef.current.forEach(marker => marker.remove());
            markersRef.current = [];
            if (popupRef.current) {
                popupRef.current.remove();
                popupRef.current = null;
            }
        };
    }, [map, stations, onStationClick]);

    return null;
}
