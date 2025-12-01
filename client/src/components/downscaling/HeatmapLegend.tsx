import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getAllAQICategories } from "@/utils/colorMaps";

interface HeatmapLegendProps {
    visible?: boolean;
    colormap?: string;
}

export default function HeatmapLegend({ visible = true, colormap = 'aqi_standard' }: HeatmapLegendProps) {
    if (!visible) return null;

    const categories = getAllAQICategories();

    return (
        <Card className="absolute bottom-8 left-8 z-10 w-64 shadow-lg">
            <CardHeader className="pb-3">
                <CardTitle className="text-sm">AQI Scale</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
                {categories.map((category) => (
                    <div key={category.label} className="flex items-center gap-2">
                        <div
                            className="w-8 h-4 rounded"
                            style={{ backgroundColor: category.color }}
                        />
                        <div className="flex-1">
                            <div className="text-xs font-medium">{category.label}</div>
                            <div className="text-xs text-muted-foreground">
                                {category.min}-{category.max}
                            </div>
                        </div>
                    </div>
                ))}
            </CardContent>
        </Card>
    );
}
