import { useEffect, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { Card, CardContent } from "@/components/ui/card";
import { getAQILevel } from "./AQIBadge";

export interface MapZone {
  id: string;
  name: string;
  aqi: number;
  lat: number;
  lng: number;
  lastUpdated?: string;
}

export interface AQIMapProps {
  zones: MapZone[];
  center?: { lat: number; lng: number };
  zoom?: number;
  onZoneClick?: (zone: MapZone) => void;
  selectedZoneId?: string;
}

export default function AQIMap({
  zones = [],
  center = { lat: 28.6139, lng: 77.2090 },
  zoom = 10,
  onZoneClick,
  selectedZoneId,
}: AQIMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<Map<string, maplibregl.Marker>>(new Map());
  const [mapLoaded, setMapLoaded] = useState(false);

  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    map.current = new maplibregl.Map({
      container: mapContainer.current,
      style: {
        version: 8,
        sources: {
          'osm': {
            type: 'raster',
            tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
            tileSize: 256,
            attribution: '© OpenStreetMap contributors',
          },
        },
        layers: [
          {
            id: 'osm',
            type: 'raster',
            source: 'osm',
          },
        ],
      },
      center: [center.lng, center.lat],
      zoom: zoom,
    });

    map.current.addControl(new maplibregl.NavigationControl(), 'top-right');

    map.current.on('load', () => {
      setMapLoaded(true);
    });

    return () => {
      markersRef.current.forEach(marker => marker.remove());
      markersRef.current.clear();
      map.current?.remove();
      map.current = null;
    };
  }, []);

  useEffect(() => {
    if (!map.current || !mapLoaded) return;

    markersRef.current.forEach(marker => marker.remove());
    markersRef.current.clear();

    zones.forEach((zone) => {
      const level = getAQILevel(zone.aqi);
      const isSelected = selectedZoneId === zone.id;

      const el = document.createElement('div');
      el.className = 'aqi-marker';
      el.style.backgroundColor = `hsl(${level.color})`;
      el.style.width = isSelected ? '48px' : '40px';
      el.style.height = isSelected ? '48px' : '40px';
      el.style.borderRadius = '50%';
      el.style.border = '3px solid white';
      el.style.boxShadow = '0 2px 8px rgba(0,0,0,0.3)';
      el.style.display = 'flex';
      el.style.alignItems = 'center';
      el.style.justifyContent = 'center';
      el.style.cursor = 'pointer';
      el.style.transition = 'all 0.2s ease';
      el.innerHTML = `<span style="color: white; font-weight: bold; font-size: 12px;">${zone.aqi}</span>`;
      el.setAttribute('data-testid', `marker-${zone.id}`);

      const popup = new maplibregl.Popup({ 
        offset: 25,
        closeButton: false,
        closeOnClick: false,
      }).setHTML(`
        <div style="padding: 8px; min-width: 150px;">
          <div style="font-weight: bold; margin-bottom: 4px;">${zone.name}</div>
          <div style="font-size: 12px; color: #666; margin-bottom: 4px;">
            AQI: <span style="font-family: monospace; font-weight: bold; color: #000;">${zone.aqi}</span>
          </div>
          <div style="font-size: 11px; color: hsl(${level.color}); font-weight: 500;">
            ${level.label}
          </div>
        </div>
      `);

      el.addEventListener('mouseenter', () => {
        el.style.transform = 'scale(1.1)';
        popup.setLngLat([zone.lng, zone.lat]).addTo(map.current!);
      });

      el.addEventListener('mouseleave', () => {
        el.style.transform = 'scale(1)';
        popup.remove();
      });

      el.addEventListener('click', () => {
        if (onZoneClick) {
          onZoneClick(zone);
        }
      });

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([zone.lng, zone.lat])
        .addTo(map.current!);

      markersRef.current.set(zone.id, marker);
    });
  }, [zones, mapLoaded, onZoneClick, selectedZoneId]);

  useEffect(() => {
    if (!map.current || zones.length === 0) return;

    const bounds = new maplibregl.LngLatBounds();
    zones.forEach(zone => {
      bounds.extend([zone.lng, zone.lat]);
    });

    map.current.fitBounds(bounds, {
      padding: 50,
      maxZoom: 12,
    });
  }, [zones]);

  const aqiLevels = [
    { level: "Good", color: "142 69% 58%", range: "0-50" },
    { level: "Moderate", color: "48 96% 53%", range: "51-100" },
    { level: "Unhealthy for Sensitive", color: "36 100% 50%", range: "101-150" },
    { level: "Unhealthy", color: "0 84% 60%", range: "151-200" },
    { level: "Very Unhealthy", color: "271 81% 56%", range: "201-300" },
    { level: "Hazardous", color: "0 63% 31%", range: "301+" },
  ];

  return (
    <Card className="w-full h-full min-h-[400px]" data-testid="card-map">
      <CardContent className="p-0 h-full flex flex-col relative">
        <div ref={mapContainer} className="flex-1 min-h-[350px]" data-testid="map-container" />
        
        <div className="absolute bottom-4 right-4 bg-background/95 backdrop-blur rounded-md shadow-lg p-3 max-w-[220px] z-10">
          <h3 className="text-xs font-semibold mb-2">AQI Scale</h3>
          <div className="space-y-1">
            {aqiLevels.map((item) => (
              <div key={item.level} className="flex items-center gap-2 text-xs">
                <div
                  className="w-3 h-3 rounded-sm flex-shrink-0"
                  style={{ backgroundColor: `hsl(${item.color})` }}
                />
                <div className="min-w-0 flex-1">
                  <span className="font-medium block truncate">{item.level}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
