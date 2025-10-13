import AQICard from "@/components/AQICard";
import ForecastChart from "@/components/ForecastChart";
import PollutionSourcesChart from "@/components/PollutionSourcesChart";
import PolicySimulator from "@/components/PolicySimulator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, TrendingUp, Wind } from "lucide-react";

export default function Dashboard() {
  const forecastData = [
    { time: "00:00", aqi: 145 },
    { time: "03:00", aqi: 132 },
    { time: "06:00", aqi: 118 },
    { time: "09:00", aqi: 165 },
    { time: "12:00", aqi: 178 },
    { time: "15:00", aqi: 192 },
    { time: "18:00", aqi: 185 },
    { time: "21:00", aqi: 158 },
    { time: "24:00", aqi: 142 },
  ];

  const pollutionSources = [
    { source: "Vehicles", percentage: 35, color: "hsl(0 84% 60%)" },
    { source: "Industry", percentage: 28, color: "hsl(27 96% 61%)" },
    { source: "Construction", percentage: 18, color: "hsl(48 89% 60%)" },
    { source: "Biomass Burning", percentage: 12, color: "hsl(291 64% 42%)" },
    { source: "Other", percentage: 7, color: "hsl(215 16% 47%)" },
  ];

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

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <AQICard location="Delhi" aqi={185} timestamp="5 mins ago" />
          <AQICard location="Noida" aqi={178} timestamp="10 mins ago" />
          <AQICard location="Gurgaon" aqi={165} timestamp="8 mins ago" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Current Alert Level</CardTitle>
              <AlertCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-aqi-unhealthy" data-testid="text-alert-level">Unhealthy</div>
              <p className="text-xs text-muted-foreground mt-1">
                Sensitive groups should limit outdoor exposure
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
          <ForecastChart data={forecastData} />
          <PollutionSourcesChart data={pollutionSources} />
        </div>

        <div className="mb-8">
          <PolicySimulator policies={policies} baseAQI={185} />
        </div>
      </div>
    </div>
  );
}
