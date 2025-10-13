import AQIMap from "@/components/AQIMap";
import AQICard from "@/components/AQICard";
import { useState } from "react";

interface MapZone {
  id: string;
  name: string;
  aqi: number;
  lat: number;
  lng: number;
}

export default function MapPage() {
  const [selectedZone, setSelectedZone] = useState<MapZone | null>(null);

  const zones: MapZone[] = [
    { id: "1", name: "Connaught Place", aqi: 195, lat: 28.6315, lng: 77.2167 },
    { id: "2", name: "Dwarka", aqi: 178, lat: 28.5921, lng: 77.0460 },
    { id: "3", name: "Rohini", aqi: 165, lat: 28.7495, lng: 77.0736 },
    { id: "4", name: "Nehru Place", aqi: 188, lat: 28.5494, lng: 77.2501 },
    { id: "5", name: "Anand Vihar", aqi: 205, lat: 28.6469, lng: 77.3158 },
    { id: "6", name: "Punjabi Bagh", aqi: 172, lat: 28.6692, lng: 77.1317 },
    { id: "7", name: "Okhla", aqi: 198, lat: 28.5355, lng: 77.2756 },
    { id: "8", name: "Mayur Vihar", aqi: 182, lat: 28.6081, lng: 77.2989 },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-2" data-testid="text-page-title">
            Live AQI Map
          </h1>
          <p className="text-muted-foreground">
            Explore real-time air quality data across different zones
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <AQIMap zones={zones} onZoneClick={setSelectedZone} />
          </div>

          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Zone Details</h2>
            {selectedZone ? (
              <AQICard
                location={selectedZone.name}
                aqi={selectedZone.aqi}
                timestamp="Just now"
              />
            ) : (
              <div className="text-center p-8 text-muted-foreground border rounded-md">
                <p>Click on a zone to view details</p>
              </div>
            )}

            <div className="space-y-2">
              <h3 className="text-lg font-semibold">All Zones</h3>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {zones.map((zone) => (
                  <AQICard
                    key={zone.id}
                    location={zone.name}
                    aqi={zone.aqi}
                    onClick={() => setSelectedZone(zone)}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
