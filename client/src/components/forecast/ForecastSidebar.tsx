import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CitySearch } from "./CitySearch";
import { City } from "@/utils/forecastApi";
import { Calendar, Loader2, Play } from "lucide-react";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { Info } from "lucide-react";

interface ForecastSidebarProps {
    selectedCity: City | null;
    onCitySelect: (city: City) => void;
    onRunForecast: () => void;
    isLoading: boolean;
    dateRange: string;
    onDateRangeChange: (range: string) => void;
}

export function ForecastSidebar({
    selectedCity,
    onCitySelect,
    onRunForecast,
    isLoading,
    dateRange,
    onDateRangeChange,
}: ForecastSidebarProps) {
    return (
        <Card className="h-full">
            <CardHeader>
                <CardTitle>Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                {/* City Selection */}
                <div className="space-y-2">
                    <label className="text-sm font-medium">Location</label>
                    <CitySearch onCitySelect={onCitySelect} selectedCity={selectedCity} />
                </div>

                {/* Date Selection */}
                <div className="space-y-2">
                    <label className="text-sm font-medium">Forecast Horizon</label>
                    <Select value={dateRange} onValueChange={onDateRangeChange}>
                        <SelectTrigger>
                            <SelectValue placeholder="Select range" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="today">Next 24 Hours</SelectItem>
                            {/* Future: Add 48h/7d options */}
                        </SelectContent>
                    </Select>
                </div>

                {/* Info Tooltip */}
                <div className="bg-muted/50 p-3 rounded-md text-xs text-muted-foreground flex gap-2">
                    <Info className="h-4 w-4 shrink-0 mt-0.5" />
                    <p>
                        Predictions are generated using real-time AQI data from OpenAQ and meteorological forecasts from Open-Meteo, processed by our XGBoost model.
                    </p>
                </div>

                {/* Run Button */}
                <Button
                    className="w-full"
                    size="lg"
                    onClick={onRunForecast}
                    disabled={!selectedCity || isLoading}
                >
                    {isLoading ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Generating...
                        </>
                    ) : (
                        <>
                            <Play className="mr-2 h-4 w-4" />
                            Run Forecast
                        </>
                    )}
                </Button>

                {/* Status Indicator */}
                {selectedCity && !isLoading && (
                    <div className="text-xs text-center text-muted-foreground">
                        Ready to forecast for {selectedCity.name}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
