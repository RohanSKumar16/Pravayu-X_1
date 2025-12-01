import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { MapPin } from "lucide-react";

interface Station {
  id: number;
  name: string;
  lat: number;
  lon: number;
  aqi: number;
  category: string;
  pm25: number;
  pm10: number;
  no2: number;
  co: number;
  timestamp: string;
}

interface StationsResponse {
  success: boolean;
  stations: Station[];
  count: number;
}

const fetchStations = async (): Promise<StationsResponse> => {
  const response = await fetch("/api/realtime/stations");
  if (!response.ok) {
    throw new Error("Failed to load stations");
  }
  return response.json();
};

const pollutantLabels: Record<keyof Pick<Station, "pm25" | "pm10" | "no2" | "co">, string> = {
  pm25: "PM2.5",
  pm10: "PM10",
  no2: "NO₂",
  co: "CO",
};

export default function RealtimePage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["realtime-stations"],
    queryFn: fetchStations,
    refetchInterval: 60_000,
  });

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold mb-2" data-testid="text-realtime-title">
              Real-Time AQI
            </h1>
            <p className="text-muted-foreground max-w-2xl">
              Live feeds from urban and peri-urban stations show how each pollutant behaves through the day.
            </p>
          </div>
          <div className="text-sm text-muted-foreground">
            Updated {data?.stations?.[0]?.timestamp ? new Date(data.stations[0].timestamp).toLocaleTimeString() : "—"}
          </div>
        </div>

        {error && <p className="text-sm text-destructive">{(error as Error).message}</p>}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading
            ? Array.from({ length: 6 }).map((_, idx) => <Skeleton key={idx} className="h-48" />)
            : data?.stations.map((station) => (
                <Card key={station.id} className="hover-elevate transition-all">
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-primary" />
                      <span>{station.name}</span>
                    </CardTitle>
                    <p className="text-xs text-muted-foreground">{station.category}</p>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl font-bold">{station.aqi}</span>
                      <span className="text-sm text-muted-foreground">AQI</span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-sm">
                      {Object.keys(pollutantLabels).map((key) => {
                        const value = station[key as keyof typeof pollutantLabels] as number;
                        return (
                          <div key={key} className="p-3 rounded-md border">
                            <p className="text-xs text-muted-foreground">{pollutantLabels[key as keyof typeof pollutantLabels]}</p>
                            <p className="text-lg font-semibold">{value.toFixed(1)}</p>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              ))}
        </div>
      </div>
    </div>
  );
}

