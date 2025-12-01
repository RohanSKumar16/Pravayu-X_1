/**
 * Route Sidebar Component
 * Displays route details and comparison
 */

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, Navigation, Activity, X } from "lucide-react";
import { formatDistance, formatDuration } from "@/utils/routing";
import { getExposureLevel } from "@/utils/aqi";
import type { RouteData } from "./RouteLayer";

interface RouteSidebarProps {
    routes: RouteData[];
    selectedRoute: number;
    onSelectRoute: (index: number) => void;
    onClose: () => void;
}

export default function RouteSidebar({
    routes,
    selectedRoute,
    onSelectRoute,
    onClose
}: RouteSidebarProps) {
    if (routes.length === 0) return null;

    const currentRoute = routes[selectedRoute];
    const exposure = getExposureLevel(currentRoute.exposureScore);

    return (
        <div className="absolute top-4 right-4 w-80 z-10 space-y-3">
            {/* Current Route Details */}
            <Card className="shadow-lg">
                <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                        <CardTitle className="text-base">Route Details</CardTitle>
                        <Button variant="ghost" size="sm" onClick={onClose} className="h-6 w-6 p-0">
                            <X className="h-4 w-4" />
                        </Button>
                    </div>
                </CardHeader>
                <CardContent className="space-y-3">
                    {/* Exposure Badge */}
                    <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Air Quality</span>
                        <Badge
                            style={{
                                backgroundColor: exposure.color,
                                color: "white"
                            }}
                            className="font-semibold"
                        >
                            {exposure.label}
                        </Badge>
                    </div>

                    {/* Stats */}
                    <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm">
                            <Navigation className="h-4 w-4 text-muted-foreground" />
                            <span className="text-muted-foreground">Distance:</span>
                            <span className="font-semibold ml-auto">{formatDistance(currentRoute.distance)}</span>
                        </div>

                        <div className="flex items-center gap-2 text-sm">
                            <Clock className="h-4 w-4 text-muted-foreground" />
                            <span className="text-muted-foreground">Duration:</span>
                            <span className="font-semibold ml-auto">{formatDuration(currentRoute.duration)}</span>
                        </div>

                        <div className="flex items-center gap-2 text-sm">
                            <Activity className="h-4 w-4 text-muted-foreground" />
                            <span className="text-muted-foreground">Avg AQI:</span>
                            <span className="font-semibold ml-auto">{Math.round(currentRoute.exposureScore)}</span>
                        </div>
                    </div>

                    {/* Health Message */}
                    <div className="p-3 bg-muted rounded-md">
                        <p className="text-xs text-muted-foreground">
                            {exposure.level === "LOW" && "Air quality is good along this route. Safe for outdoor activities."}
                            {exposure.level === "MODERATE" && "Air quality is acceptable. Sensitive individuals should consider limiting prolonged outdoor exertion."}
                            {exposure.level === "HIGH" && "Air quality is unhealthy. Everyone may begin to experience health effects. Sensitive groups should avoid prolonged outdoor exertion."}
                            {exposure.level === "VERY HIGH" && "Air quality is dangerous. Health alert: everyone is more likely to be affected. Avoid outdoor activities if possible."}
                        </p>
                    </div>
                </CardContent>
            </Card>

            {/* Route Comparison */}
            {routes.length > 1 && (
                <Card className="shadow-lg">
                    <CardHeader className="pb-3">
                        <CardTitle className="text-sm">Alternative Routes</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        {routes.map((route, index) => {
                            const routeExposure = getExposureLevel(route.exposureScore);
                            const isSelected = index === selectedRoute;

                            return (
                                <button
                                    key={index}
                                    onClick={() => onSelectRoute(index)}
                                    className={`w-full p-3 rounded-md border transition-all ${isSelected
                                            ? "border-primary bg-accent"
                                            : "border-border hover:bg-accent/50"
                                        }`}
                                >
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-xs font-semibold">Route {index + 1}</span>
                                        <Badge
                                            style={{
                                                backgroundColor: routeExposure.color,
                                                color: "white"
                                            }}
                                            className="text-[10px] px-1.5 py-0"
                                        >
                                            {routeExposure.label}
                                        </Badge>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2 text-xs">
                                        <div>
                                            <span className="text-muted-foreground">Distance:</span>
                                            <div className="font-semibold">{formatDistance(route.distance)}</div>
                                        </div>
                                        <div>
                                            <span className="text-muted-foreground">Duration:</span>
                                            <div className="font-semibold">{formatDuration(route.duration)}</div>
                                        </div>
                                    </div>
                                    <div className="mt-2 text-xs">
                                        <span className="text-muted-foreground">Avg AQI: </span>
                                        <span className="font-semibold">{Math.round(route.exposureScore)}</span>
                                    </div>
                                </button>
                            );
                        })}
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
