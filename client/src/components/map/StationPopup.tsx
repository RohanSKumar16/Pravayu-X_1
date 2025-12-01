/**
 * Station Popup Component
 * Displays detailed AQI information for a monitoring station
 */

import { X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getAQICategory, getPollutantName } from "@/utils/aqi";

export interface StationData {
    id: string;
    name: string;
    lat: number;
    lon: number;
    aqi: number;
    category: string;
    color: string;
    timestamp: string;
    pollutants?: {
        pm25?: number;
        pm10?: number;
        no2?: number;
        o3?: number;
        co?: number;
        so2?: number;
    };
}

interface StationPopupProps {
    station: StationData;
    onClose: () => void;
}

export default function StationPopup({ station, onClose }: StationPopupProps) {
    const category = getAQICategory(station.aqi);
    const timestamp = new Date(station.timestamp).toLocaleString();

    return (
        <Card className="w-80 shadow-xl border-2 animate-in fade-in slide-in-from-bottom-4 duration-300">
            <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                        <CardTitle className="text-base truncate">{station.name}</CardTitle>
                        <p className="text-xs text-muted-foreground mt-1">
                            {station.lat.toFixed(4)}, {station.lon.toFixed(4)}
                        </p>
                    </div>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 flex-shrink-0"
                        onClick={onClose}
                    >
                        <X className="h-4 w-4" />
                    </Button>
                </div>
            </CardHeader>

            <CardContent className="space-y-4">
                {/* AQI Display */}
                <div className="text-center p-4 rounded-lg" style={{ backgroundColor: category.color }}>
                    <div className="text-4xl font-bold text-white mb-1">
                        {Math.round(station.aqi)}
                    </div>
                    <div className="text-sm font-medium text-white opacity-90">
                        {category.label}
                    </div>
                </div>

                {/* Health Message */}
                <div className="bg-accent p-3 rounded-md">
                    <p className="text-xs text-foreground leading-relaxed">
                        {category.healthMessage}
                    </p>
                </div>

                {/* Pollutant Breakdown */}
                {station.pollutants && Object.keys(station.pollutants).length > 0 && (
                    <div>
                        <h4 className="text-sm font-semibold mb-2">Pollutant Levels</h4>
                        <div className="grid grid-cols-2 gap-2">
                            {Object.entries(station.pollutants).map(([key, value]) => {
                                if (value === undefined || value === null) return null;
                                return (
                                    <div
                                        key={key}
                                        className="bg-background border rounded p-2 text-center"
                                    >
                                        <div className="text-xs text-muted-foreground">
                                            {getPollutantName(key)}
                                        </div>
                                        <div className="text-sm font-semibold mt-1">
                                            {typeof value === 'number' ? value.toFixed(1) : value}
                                            <span className="text-xs text-muted-foreground ml-1">
                                                μg/m³
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Timestamp */}
                <div className="text-xs text-muted-foreground text-center pt-2 border-t">
                    Last updated: {timestamp}
                </div>
            </CardContent>
        </Card>
    );
}
