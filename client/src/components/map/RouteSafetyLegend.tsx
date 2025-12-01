/**
 * Route Safety Legend Component
 * Shows color coding for route safety levels
 */

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function RouteSafetyLegend() {
    const levels = [
        { label: "Safe Route", color: "#2ECC71", range: "AQI 0-50" },
        { label: "Moderate Route", color: "#F1C40F", range: "AQI 51-100" },
        { label: "Unhealthy Route", color: "#E67E22", range: "AQI 101-200" },
        { label: "Dangerous Route", color: "#E74C3C", range: "AQI 200+" }
    ];

    return (
        <Card className="w-full">
            <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold">Route Safety</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
                {levels.map((level) => (
                    <div key={level.label} className="flex items-center gap-2 text-xs">
                        <div
                            className="w-8 h-1 rounded flex-shrink-0"
                            style={{ backgroundColor: level.color }}
                        />
                        <span className="flex-1">{level.label}</span>
                        <span className="text-muted-foreground text-[10px]">{level.range}</span>
                    </div>
                ))}
            </CardContent>
        </Card>
    );
}
