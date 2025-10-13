import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { getAQILevel } from "./AQIBadge";

export interface ForecastDataPoint {
  time: string;
  aqi: number;
}

export interface ForecastChartProps {
  data: ForecastDataPoint[];
  title?: string;
}

export default function ForecastChart({ data, title = "24-Hour AQI Forecast" }: ForecastChartProps) {
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const aqi = payload[0].value;
      const level = getAQILevel(aqi);
      return (
        <div className="bg-card border border-border rounded-md p-3 shadow-md">
          <p className="text-sm font-medium">{payload[0].payload.time}</p>
          <p className={`text-lg font-bold font-mono ${level.textColor.replace('text-white', 'text-foreground')}`}>
            AQI: {aqi}
          </p>
          <p className="text-xs text-muted-foreground">{level.label}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <Card data-testid="card-forecast-chart">
      <CardHeader>
        <CardTitle className="text-xl">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="aqiGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(217 91% 60%)" stopOpacity={0.3} />
                <stop offset="95%" stopColor="hsl(217 91% 60%)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis
              dataKey="time"
              className="text-xs"
              tick={{ fill: "hsl(var(--muted-foreground))" }}
            />
            <YAxis
              className="text-xs"
              tick={{ fill: "hsl(var(--muted-foreground))" }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="aqi"
              stroke="hsl(217 91% 60%)"
              strokeWidth={2}
              fill="url(#aqiGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
