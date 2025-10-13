import AQIMap from "@/components/AQIMap";
import AQICard from "@/components/AQICard";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";

interface MapZone {
  id: string;
  name: string;
  aqi: number;
  lat: number;
  lng: number;
  lastUpdated?: string;
}

export default function MapPage() {
  const [selectedZone, setSelectedZone] = useState<MapZone | null>(null);

  const { data: zones, isLoading } = useQuery<MapZone[]>({
    queryKey: ["/api/zones"],
  });

  const formatTimestamp = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMinutes = Math.floor((now.getTime() - date.getTime()) / 60000);
    
    if (diffMinutes < 1) return "Just now";
    if (diffMinutes < 60) return `${diffMinutes} mins ago`;
    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return `${diffHours} hours ago`;
    return date.toLocaleDateString();
  };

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

        {isLoading ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Skeleton className="lg:col-span-2 h-96" />
            <Skeleton className="h-96" />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <AQIMap 
                zones={zones || []} 
                onZoneClick={setSelectedZone}
                selectedZoneId={selectedZone?.id}
              />
            </div>

            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Zone Details</h2>
              {selectedZone ? (
                <AQICard
                  location={selectedZone.name}
                  aqi={selectedZone.aqi}
                  timestamp={selectedZone.lastUpdated ? formatTimestamp(selectedZone.lastUpdated) : "Just now"}
                />
              ) : (
                <div className="text-center p-8 text-muted-foreground border rounded-md">
                  <p>Click on a zone to view details</p>
                </div>
              )}

              <div className="space-y-2">
                <h3 className="text-lg font-semibold">All Zones</h3>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {zones?.map((zone) => (
                    <AQICard
                      key={zone.id}
                      location={zone.name}
                      aqi={zone.aqi}
                      timestamp={zone.lastUpdated ? formatTimestamp(zone.lastUpdated) : "Just now"}
                      onClick={() => setSelectedZone(zone)}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
