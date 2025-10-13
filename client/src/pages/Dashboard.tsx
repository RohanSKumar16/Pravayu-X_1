import AQICard from "@/components/AQICard";
import ForecastChart from "@/components/ForecastChart";
import PollutionSourcesChart from "@/components/PollutionSourcesChart";
import PolicySimulator from "@/components/PolicySimulator";
import DemoModeBanner from "@/components/DemoModeBanner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, TrendingUp, Wind } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";

interface Zone {
  id: string;
  name: string;
  lat: number;
  lng: number;
  aqi: number;
  lastUpdated: string;
}

interface ForecastPoint {
  time: string;
  aqi: number;
}

interface PollutionSource {
  source: string;
  percentage: number;
  color: string;
}

export default function Dashboard() {
  const { data: zones, isLoading: zonesLoading } = useQuery<Zone[]>({
    queryKey: ["/api/zones"],
  });

  const mainZone = zones?.[0];

  const { data: forecastData, isLoading: forecastLoading } = useQuery<ForecastPoint[]>({
    queryKey: ["/api/forecast", mainZone?.id],
    enabled: !!mainZone?.id,
    queryFn: async () => {
      const response = await fetch(`/api/forecast?zone_id=${mainZone?.id}&hours=24`);
      if (!response.ok) throw new Error("Failed to fetch forecast");
      const data = await response.json();
      return data.map((point: any) => ({
        time: new Date(point.time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        aqi: point.aqi,
      }));
    },
  });

  const { data: pollutionSources, isLoading: sourcesLoading } = useQuery<PollutionSource[]>({
    queryKey: ["/api/source_attribution", mainZone?.id],
    enabled: !!mainZone?.id,
    queryFn: async () => {
      const response = await fetch(`/api/source_attribution?zone_id=${mainZone?.id}`);
      if (!response.ok) throw new Error("Failed to fetch pollution sources");
      const data = await response.json();
      const colors = [
        "hsl(0 84% 60%)",
        "hsl(27 96% 61%)",
        "hsl(48 89% 60%)",
        "hsl(291 64% 42%)",
        "hsl(215 16% 47%)",
      ];
      return data.map((source: any, index: number) => ({
        ...source,
        color: colors[index % colors.length],
      }));
    },
  });

  const policies = [
    {
      id: "odd-even",
      label: "Odd-Even Vehicle Rule",
      description: "Restrict vehicles based on registration number",
      impact: -25,
    },
    {
      id: "construction-ban",
      label: "Construction Activity Ban",
      description: "Temporary halt on construction during high pollution",
      impact: -18,
    },
    {
      id: "public-transport",
      label: "Free Public Transport",
      description: "Encourage public transport usage",
      impact: -12,
    },
    {
      id: "industrial-limit",
      label: "Industrial Emission Limits",
      description: "Stricter emission controls for industries",
      impact: -20,
    },
  ];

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
            Air Quality Dashboard
          </h1>
          <p className="text-muted-foreground">
            Real-time monitoring and forecasting for Delhi NCR region
          </p>
        </div>

        <DemoModeBanner />

        {zonesLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {zones?.slice(0, 3).map((zone) => (
              <AQICard
                key={zone.id}
                location={zone.name}
                aqi={zone.aqi}
                timestamp={formatTimestamp(zone.lastUpdated)}
              />
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Current Alert Level</CardTitle>
              <AlertCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-aqi-unhealthy" data-testid="text-alert-level">
                {mainZone && mainZone.aqi > 150 ? "Unhealthy" : "Moderate"}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {mainZone && mainZone.aqi > 150 
                  ? "Sensitive groups should limit outdoor exposure"
                  : "Air quality is acceptable"}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">24h Trend</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-aqi-unhealthy" data-testid="text-trend">+12% ↑</div>
              <p className="text-xs text-muted-foreground mt-1">
                Air quality worsening compared to yesterday
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Dominant Pollutant</CardTitle>
              <Wind className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-pollutant">PM2.5</div>
              <p className="text-xs text-muted-foreground mt-1">
                Fine particulate matter from vehicles
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {forecastLoading ? (
            <Skeleton className="h-96" />
          ) : forecastData ? (
            <ForecastChart data={forecastData} />
          ) : null}

          {sourcesLoading ? (
            <Skeleton className="h-96" />
          ) : pollutionSources ? (
            <PollutionSourcesChart data={pollutionSources} />
          ) : null}
        </div>

        <div className="mb-8">
          {mainZone && <PolicySimulator policies={policies} baseAQI={mainZone.aqi} />}
        </div>
      </div>
    </div>
  );
}
