/**
 * AQI Gradient Legend Component
 * Displays the AQI color scale
 */

import { Card, CardContent } from "@/components/ui/card";
import { AQI_CATEGORIES } from "@/utils/aqi";

export default function AQIGradientLegend() {
    return (
        <Card className="w-64 shadow-lg">
            <CardContent className="p-3">
                <h3 className="text-xs font-semibold mb-2">AQI Scale</h3>
                <div className="space-y-1.5">
                    {AQI_CATEGORIES.map((category) => (
                        <div key={category.label} className="flex items-center gap-2">
                            <div
                                className="w-6 h-6 rounded flex-shrink-0 border border-white/20"
                                style={{ backgroundColor: category.color }}
                            />
                            <div className="flex-1 min-w-0">
                                <p className="text-xs font-medium truncate">{category.label}</p>
                            </div>
                            <span className="text-[10px] text-muted-foreground flex-shrink-0">
                                {category.range}
                            </span>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}
