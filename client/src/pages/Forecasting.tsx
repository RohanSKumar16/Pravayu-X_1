import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Search, TrendingUp, TrendingDown, Minus, Cloud, Wind, Droplets, Info } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart, ReferenceLine } from "recharts";
import { motion } from "framer-motion";
import { getAQICategory } from "@/utils/aqi";
import {
    Tooltip as UITooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";

interface City {
    name: string;
    display_name: string;
    lat: number;
    lon: number;
}

interface ForecastPoint {
    time: string;
    aqi: number;
    category: string;
    confidence: number;
    factors: {
        meteorological: number;
        temporal: number;
        persistence: number;
    };
}

interface ForecastResult {
    city: string;
    forecast: ForecastPoint[];
    statistics: {
        min: number;
        max: number;
        avg: number;
        dominantPollutant: string;
        trend: "Improving" | "Stable" | "Worsening";
    };
    confidence: number;
}

export default function ForecastingPage() {
    const [cityQuery, setCityQuery] = useState("");
    const [selectedCity, setSelectedCity] = useState<City | null>(null);
    const [showSuggestions, setShowSuggestions] = useState(false);

    // City search
    const { data: cities, isLoading: searchLoading } = useQuery<{ cities: City[] }>({
        queryKey: ["/api/forecast/search-city", cityQuery],
        queryFn: async () => {
            if (cityQuery.length < 2) return { cities: [] };
            const response = await fetch(`/api/forecast/search-city?q=${encodeURIComponent(cityQuery)}`);
            if (!response.ok) throw new Error("Search failed");
            return response.json();
        },
        enabled: cityQuery.length >= 2,
    });

    // Forecast data
    const { data: forecastData, isLoading: forecastLoading, error } = useQuery<ForecastResult>({
        queryKey: ["/api/forecast/run", selectedCity?.name],
        queryFn: async () => {
            if (!selectedCity) throw new Error("No city selected");
            const response = await fetch("/api/forecast/run", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    city: selectedCity.name,
                    lat: selectedCity.lat,
                    lon: selectedCity.lon,
                }),
            });
            if (!response.ok) throw new Error("Forecast failed");
            return response.json();
        },
        enabled: !!selectedCity,
    });

    const handleCitySelect = (city: City) => {
        setSelectedCity(city);
        setCityQuery(city.display_name);
        setShowSuggestions(false);
    };

    const getTrendIcon = (trend: string) => {
        if (trend === "Improving") return <TrendingDown className="h-5 w-5 text-green-500" />;
        if (trend === "Worsening") return <TrendingUp className="h-5 w-5 text-red-500" />;
        return <Minus className="h-5 w-5 text-yellow-500" />;
    };

    const getTrendColor = (trend: string) => {
        if (trend === "Improving") return "text-green-500";
        if (trend === "Worsening") return "text-red-500";
        return "text-yellow-500";
    };

    const formatFactor = (val: number) => {
        const pct = Math.round(val * 100);
        return pct > 0 ? `+${pct}%` : `${pct}%`;
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-primary/10">
            <div className="max-w-7xl mx-auto px-4 py-8">
                {/* Header */}
                <motion.div
                    className="mb-8"
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <div className="flex items-center gap-3 mb-3">
                        <div className="p-3 bg-primary/10 rounded-xl">
                            <Cloud className="h-8 w-8 text-primary" />
                        </div>
                        <div>
                            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                                AI-Powered Forecasting
                            </h1>
                            <p className="text-muted-foreground mt-1">
                                48-hour AQI predictions using physics-informed ML model
                            </p>
                        </div>
                    </div>
                </motion.div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left Panel - City Search */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 }}
                    >
                        <Card className="hover-elevate transition-all duration-300 rounded-2xl h-full">
                            <CardHeader>
                                <CardTitle className="text-lg">Select City</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="relative">
                                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        placeholder="Search for a city..."
                                        value={cityQuery}
                                        onChange={(e) => {
                                            setCityQuery(e.target.value);
                                            setShowSuggestions(true);
                                        }}
                                        className="pl-9"
                                    />

                                    {showSuggestions && cities?.cities && cities.cities.length > 0 && (
                                        <div className="absolute z-10 w-full mt-1 bg-background border rounded-md shadow-lg max-h-60 overflow-y-auto">
                                            {cities.cities.map((city, index) => (
                                                <div
                                                    key={index}
                                                    className="px-3 py-2 hover:bg-accent cursor-pointer text-sm transition-colors"
                                                    onClick={() => handleCitySelect(city)}
                                                >
                                                    <div className="font-medium">{city.name}</div>
                                                    <div className="text-xs text-muted-foreground">{city.display_name}</div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {selectedCity && (
                                    <div className="p-3 bg-primary/10 rounded-lg border border-primary/20">
                                        <div className="font-medium text-primary">{selectedCity.name}</div>
                                        <div className="text-xs text-muted-foreground mt-1">{selectedCity.display_name}</div>
                                    </div>
                                )}

                                {forecastData && (
                                    <>
                                        {/* Trend Card */}
                                        <Card className="bg-gradient-to-br from-accent/50 to-accent/20 border-0">
                                            <CardContent className="pt-6">
                                                <div className="flex items-center justify-between mb-2">
                                                    <span className="text-sm font-medium">Trend</span>
                                                    {getTrendIcon(forecastData.statistics.trend)}
                                                </div>
                                                <div className={`text-2xl font-bold ${getTrendColor(forecastData.statistics.trend)}`}>
                                                    {forecastData.statistics.trend}
                                                </div>
                                                <p className="text-xs text-muted-foreground mt-2">
                                                    {forecastData.statistics.trend === "Improving" && "Air quality expected to improve"}
                                                    {forecastData.statistics.trend === "Stable" && "Air quality expected to remain stable"}
                                                    {forecastData.statistics.trend === "Worsening" && "Air quality expected to worsen"}
                                                </p>
                                            </CardContent>
                                        </Card>

                                        {/* Statistics */}
                                        <div className="grid grid-cols-3 gap-2">
                                            <Card className="text-center">
                                                <CardContent className="pt-4 pb-3">
                                                    <div className="text-xs text-muted-foreground mb-1">Min</div>
                                                    <div className="text-lg font-bold" style={{ color: getAQICategory(forecastData.statistics.min).color }}>
                                                        {Math.round(forecastData.statistics.min)}
                                                    </div>
                                                </CardContent>
                                            </Card>
                                            <Card className="text-center">
                                                <CardContent className="pt-4 pb-3">
                                                    <div className="text-xs text-muted-foreground mb-1">Avg</div>
                                                    <div className="text-lg font-bold" style={{ color: getAQICategory(forecastData.statistics.avg).color }}>
                                                        {Math.round(forecastData.statistics.avg)}
                                                    </div>
                                                </CardContent>
                                            </Card>
                                            <Card className="text-center">
                                                <CardContent className="pt-4 pb-3">
                                                    <div className="text-xs text-muted-foreground mb-1">Max</div>
                                                    <div className="text-lg font-bold" style={{ color: getAQICategory(forecastData.statistics.max).color }}>
                                                        {Math.round(forecastData.statistics.max)}
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        </div>

                                        {/* Confidence */}
                                        <Card>
                                            <CardContent className="pt-4">
                                                <div className="flex items-center justify-between mb-2">
                                                    <span className="text-sm font-medium flex items-center gap-1">
                                                        Model Confidence
                                                        <TooltipProvider>
                                                            <UITooltip>
                                                                <TooltipTrigger>
                                                                    <Info className="h-3 w-3 text-muted-foreground" />
                                                                </TooltipTrigger>
                                                                <TooltipContent>
                                                                    <p className="w-48 text-xs">Based on weather stability and historical data consistency.</p>
                                                                </TooltipContent>
                                                            </UITooltip>
                                                        </TooltipProvider>
                                                    </span>
                                                    <Badge variant="outline">{Math.round(forecastData.confidence * 100)}%</Badge>
                                                </div>
                                                <div className="w-full bg-secondary rounded-full h-2">
                                                    <div
                                                        className="bg-primary h-2 rounded-full transition-all duration-500"
                                                        style={{ width: `${forecastData.confidence * 100}%` }}
                                                    />
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </>
                                )}
                            </CardContent>
                        </Card>
                    </motion.div>

                    {/* Right Panel - Chart */}
                    <motion.div
                        className="lg:col-span-2"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        <Card className="hover-elevate transition-all duration-300 rounded-2xl h-full">
                            <CardHeader>
                                <CardTitle className="text-lg">48-Hour AQI Forecast</CardTitle>
                            </CardHeader>
                            <CardContent>
                                {forecastLoading ? (
                                    <div className="h-96 flex items-center justify-center">
                                        <div className="text-center">
                                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
                                            <p className="text-muted-foreground">Generating forecast...</p>
                                        </div>
                                    </div>
                                ) : error ? (
                                    <div className="h-96 flex items-center justify-center">
                                        <div className="text-center">
                                            <Cloud className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                            <p className="text-muted-foreground">Select a city to view forecast</p>
                                        </div>
                                    </div>
                                ) : forecastData ? (
                                    <div className="h-96">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <AreaChart data={forecastData.forecast}>
                                                <defs>
                                                    <linearGradient id="aqiGradient" x1="0" y1="0" x2="0" y2="1">
                                                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                                                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                                                    </linearGradient>
                                                </defs>
                                                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                                                <XAxis
                                                    dataKey="time"
                                                    stroke="hsl(var(--muted-foreground))"
                                                    fontSize={12}
                                                    tickLine={false}
                                                    tickFormatter={(time) => new Date(time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                />
                                                <YAxis
                                                    stroke="hsl(var(--muted-foreground))"
                                                    fontSize={12}
                                                    tickLine={false}
                                                    label={{ value: 'AQI', angle: -90, position: 'insideLeft' }}
                                                />
                                                <Tooltip
                                                    contentStyle={{
                                                        backgroundColor: 'hsl(var(--background))',
                                                        border: '1px solid hsl(var(--border))',
                                                        borderRadius: '8px',
                                                    }}
                                                    labelFormatter={(label) => new Date(label).toLocaleString()}
                                                    formatter={(value: number) => [Math.round(value), 'AQI']}
                                                />
                                                {/* AQI Category Reference Lines */}
                                                <ReferenceLine y={50} stroke="#2ECC71" strokeDasharray="3 3" label="Good" />
                                                <ReferenceLine y={100} stroke="#F1C40F" strokeDasharray="3 3" label="Moderate" />
                                                <ReferenceLine y={200} stroke="#E74C3C" strokeDasharray="3 3" label="Unhealthy" />

                                                <Area
                                                    type="monotone"
                                                    dataKey="aqi"
                                                    stroke="hsl(var(--primary))"
                                                    strokeWidth={3}
                                                    fill="url(#aqiGradient)"
                                                    animationDuration={1000}
                                                />
                                            </AreaChart>
                                        </ResponsiveContainer>
                                    </div>
                                ) : null}
                            </CardContent>
                        </Card>
                    </motion.div>
                </div>

                {/* Forecast Details & Explainability */}
                {forecastData && (
                    <motion.div
                        className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                    >
                        <Card className="hover-elevate transition-all duration-300">
                            <CardHeader className="pb-3">
                                <CardTitle className="text-sm flex items-center gap-2">
                                    <Wind className="h-4 w-4 text-primary" />
                                    Meteorological Impact
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="text-sm text-muted-foreground">
                                <p>Wind speed and humidity are currently influencing AQI by:</p>
                                <div className="text-2xl font-bold text-foreground mt-2">
                                    {formatFactor(forecastData.forecast[0].factors.meteorological)}
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="hover-elevate transition-all duration-300">
                            <CardHeader className="pb-3">
                                <CardTitle className="text-sm flex items-center gap-2">
                                    <Droplets className="h-4 w-4 text-primary" />
                                    Temporal Factors
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="text-sm text-muted-foreground">
                                <p>Time of day and traffic patterns are contributing:</p>
                                <div className="text-2xl font-bold text-foreground mt-2">
                                    {formatFactor(forecastData.forecast[0].factors.temporal)}
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="hover-elevate transition-all duration-300">
                            <CardHeader className="pb-3">
                                <CardTitle className="text-sm flex items-center gap-2">
                                    <Cloud className="h-4 w-4 text-primary" />
                                    Persistence
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="text-sm text-muted-foreground">
                                <p>Influence of past AQI levels on current prediction:</p>
                                <div className="text-2xl font-bold text-foreground mt-2">
                                    {formatFactor(forecastData.forecast[0].factors.persistence)}
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                )}
            </div>
        </div>
    );
}
