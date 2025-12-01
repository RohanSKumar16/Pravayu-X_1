/**
 * Layer Control Component
 * Floating panel for controlling map layers
 */

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Layers } from "lucide-react";

interface LayerControlProps {
    showStations: boolean;
    showDownscaling: boolean;
    showNASA: boolean;
    showSentinel: boolean;
    opacity: number;
    onToggleStations: (value: boolean) => void;
    onToggleDownscaling: (value: boolean) => void;
    onToggleNASA: (value: boolean) => void;
    onToggleSentinel: (value: boolean) => void;
    onOpacityChange: (value: number) => void;
}

export default function LayerControl({
    showStations,
    showDownscaling,
    showNASA,
    showSentinel,
    opacity,
    onToggleStations,
    onToggleDownscaling,
    onToggleNASA,
    onToggleSentinel,
    onOpacityChange
}: LayerControlProps) {
    return (
        <div className="absolute top-4 left-4 z-10">
            <Card className="w-72 shadow-xl hover-elevate transition-all duration-300">
                <CardHeader className="pb-3">
                    <CardTitle className="text-sm flex items-center gap-2">
                        <Layers className="h-4 w-4" />
                        Map Layers
                    </CardTitle>
                </CardHeader>

                <CardContent className="space-y-4">
                    {/* AQI Stations */}
                    <div className="flex items-center justify-between">
                        <Label htmlFor="stations" className="text-sm cursor-pointer">
                            AQI Stations
                        </Label>
                        <Switch
                            id="stations"
                            checked={showStations}
                            onCheckedChange={onToggleStations}
                        />
                    </div>

                    {/* Downscaling Heatmap */}
                    <div className="flex items-center justify-between">
                        <Label htmlFor="downscaling" className="text-sm cursor-pointer">
                            Downscaling Heatmap
                        </Label>
                        <Switch
                            id="downscaling"
                            checked={showDownscaling}
                            onCheckedChange={onToggleDownscaling}
                        />
                    </div>

                    {/* NASA MODIS */}
                    <div className="flex items-center justify-between">
                        <Label htmlFor="nasa" className="text-sm cursor-pointer">
                            NASA MODIS AOD
                        </Label>
                        <Switch
                            id="nasa"
                            checked={showNASA}
                            onCheckedChange={onToggleNASA}
                        />
                    </div>

                    {/* Sentinel-5P */}
                    <div className="flex items-center justify-between">
                        <Label htmlFor="sentinel" className="text-sm cursor-pointer">
                            Sentinel-5P NO₂
                        </Label>
                        <Switch
                            id="sentinel"
                            checked={showSentinel}
                            onCheckedChange={onToggleSentinel}
                        />
                    </div>

                    {/* Opacity Slider */}
                    {(showDownscaling || showNASA || showSentinel) && (
                        <div className="pt-2 border-t space-y-2">
                            <Label className="text-sm">
                                Overlay Opacity: {Math.round(opacity * 100)}%
                            </Label>
                            <Slider
                                value={[opacity]}
                                onValueChange={(v) => onOpacityChange(v[0])}
                                min={0.1}
                                max={1}
                                step={0.1}
                                className="w-full"
                            />
                        </div>
                    )}

                    {/* Info */}
                    <div className="pt-2 border-t">
                        <p className="text-[10px] text-muted-foreground leading-relaxed">
                            Toggle layers to visualize different air quality data sources.
                            Adjust opacity for better visibility.
                        </p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
