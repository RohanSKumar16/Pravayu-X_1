import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ForecastData } from "@/utils/forecastApi";
import { TrendingUp, TrendingDown, Minus, Wind, Activity } from "lucide-react";

interface ForecastStatsProps {
    stats: ForecastData["stats"];
}

export function ForecastStats({ stats }: ForecastStatsProps) {
    const TrendIcon =
        stats.trend === "Improving" ? TrendingDown :
            stats.trend === "Worsening" ? TrendingUp : Minus;

    const trendColor =
        stats.trend === "Improving" ? "text-green-500" :
            stats.trend === "Worsening" ? "text-red-500" : "text-yellow-500";

    return (
        <div className="space-y-4">
            <Card>
                <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                        Forecast Summary
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {/* Min/Max/Avg */}
                    <div className="grid grid-cols-3 gap-2 text-center">
                        <div className="p-2 bg-muted rounded-lg">
                            <div className="text-xs text-muted-foreground">Min</div>
                            <div className="font-bold text-lg">{stats.min}</div>
                        </div>
                        <div className="p-2 bg-muted rounded-lg">
                            <div className="text-xs text-muted-foreground">Avg</div>
                            <div className="font-bold text-lg">{stats.avg}</div>
                        </div>
                        <div className="p-2 bg-muted rounded-lg">
                            <div className="text-xs text-muted-foreground">Max</div>
                            <div className="font-bold text-lg">{stats.max}</div>
                        </div>
                    </div>

                    {/* Dominant Pollutant */}
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-2">
                            <Wind className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm font-medium">Dominant Pollutant</span>
                        </div>
                        <span className="font-bold text-primary">{stats.dominantPollutant}</span>
                    </div>

                    {/* Trend */}
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-2">
                            <Activity className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm font-medium">Expected Trend</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <span className={`font-bold ${trendColor}`}>{stats.trend}</span>
                            <TrendIcon className={`h-4 w-4 ${trendColor}`} />
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
