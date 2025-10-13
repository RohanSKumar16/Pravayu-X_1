import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPin } from "lucide-react";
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
  onZoneClick?: (zone: MapZone) => void;
}

export default function AQIMap({ zones, center = { lat: 28.6139, lng: 77.2090 }, onZoneClick }: AQIMapProps) {
  return (
    <Card className="h-full" data-testid="card-aqi-map">
      <CardHeader>
        <CardTitle className="text-xl">Live AQI Map</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="relative bg-muted h-96 md:h-[600px] rounded-b-md overflow-hidden">
          <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
            <div className="text-center space-y-2">
              <MapPin className="h-12 w-12 mx-auto" />
              <p className="text-sm">Map visualization placeholder</p>
              <p className="text-xs">Mapbox integration will be added here</p>
            </div>
          </div>
          
          <div className="absolute top-4 left-4 bg-card border rounded-md p-3 shadow-md max-w-xs">
            <h3 className="text-sm font-semibold mb-2">AQI Legend</h3>
            <div className="space-y-1 text-xs">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-aqi-good"></div>
                <span>0-50: Good</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-aqi-moderate"></div>
                <span>51-100: Moderate</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-aqi-sensitive"></div>
                <span>101-150: Unhealthy for Sensitive</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-aqi-unhealthy"></div>
                <span>151-200: Unhealthy</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-aqi-veryUnhealthy"></div>
                <span>201-300: Very Unhealthy</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-aqi-hazardous"></div>
                <span>301+: Hazardous</span>
              </div>
            </div>
          </div>

          <div className="absolute top-4 right-4 space-y-2">
            {zones.slice(0, 5).map((zone) => {
              const level = getAQILevel(zone.aqi);
              return (
                <button
                  key={zone.id}
                  onClick={() => {
                    console.log(`Zone clicked: ${zone.name}`);
                    onZoneClick?.(zone);
                  }}
                  className="flex items-center gap-2 bg-card border rounded-md p-2 shadow-sm hover-elevate active-elevate-2 w-40"
                  data-testid={`button-zone-${zone.id}`}
                >
                  <div className={`w-3 h-3 rounded-full ${level.bgColor}`}></div>
                  <div className="flex-1 text-left">
                    <p className="text-xs font-medium truncate">{zone.name}</p>
                    <p className="text-xs font-mono font-bold">{zone.aqi}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
