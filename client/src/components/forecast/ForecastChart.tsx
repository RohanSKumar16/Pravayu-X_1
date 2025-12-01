import {
    Area,
    AreaChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
    ReferenceLine,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ForecastData } from "@/utils/forecastApi";

interface ForecastChartProps {
    data: ForecastData["forecast"];
}

const AQI_BANDS = [
    { y1: 0, y2: 50, fill: "#22c55e", name: "Good" },
    { y1: 50, y2: 100, fill: "#eab308", name: "Satisfactory" },
    { y1: 100, y2: 200, fill: "#f97316", name: "Moderate" },
    { y1: 200, y2: 300, fill: "#ef4444", name: "Poor" },
    { y1: 300, y2: 400, fill: "#a855f7", name: "Very Poor" },
    { y1: 400, y2: 500, fill: "#881337", name: "Severe" },
];

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        const data = payload[0].payload;
        return (
            <div className="bg-background border rounded-lg p-3 shadow-lg text-sm">
                <p className="font-semibold mb-1">
                    {new Date(data.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
                <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">AQI:</span>
                    <span className="font-bold text-primary">{data.aqi}</span>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">Category:</span>
                    <span className="font-medium" style={{ color: getAQIColor(data.aqi) }}>
                        {data.category}
                    </span>
                </div>
            </div>
        );
    }
    return null;
};

function getAQIColor(aqi: number) {
    if (aqi <= 50) return "#22c55e";
    if (aqi <= 100) return "#eab308";
    if (aqi <= 200) return "#f97316";
    if (aqi <= 300) return "#ef4444";
    if (aqi <= 400) return "#a855f7";
    return "#881337";
}

export function ForecastChart({ data }: ForecastChartProps) {
    return (
        <Card className="h-full">
            <CardHeader>
                <CardTitle>24-Hour AQI Forecast</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="h-[400px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                            <defs>
                                <linearGradient id="colorAqi" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.8} />
                                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                                </linearGradient>
                            </defs>

                            {/* Background Bands */}
                            {AQI_BANDS.map((band) => (
                                <ReferenceLine
                                    key={band.name}
                                    y1={band.y1}
                                    y2={band.y2}
                                    fill={band.fill}
                                    fillOpacity={0.1}
                                    stroke="none"
                                    ifOverflow="extendDomain"
                                />
                            ))}

                            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                            <XAxis
                                dataKey="time"
                                tickFormatter={(time) => new Date(time).getHours() + 'h'}
                                className="text-xs text-muted-foreground"
                            />
                            <YAxis className="text-xs text-muted-foreground" />
                            <Tooltip content={<CustomTooltip />} />
                            <Area
                                type="monotone"
                                dataKey="aqi"
                                stroke="hsl(var(--primary))"
                                fillOpacity={1}
                                fill="url(#colorAqi)"
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
    );
}
