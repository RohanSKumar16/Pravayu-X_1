import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface StatsPanelProps {
    stats?: {
        min_aqi: number;
        max_aqi: number;
        mean_aqi: number;
        city?: string;
        date?: string;
        bounds?: {
            west: number;
            south: number;
            east: number;
            north: number;
        };
    };
    loading?: boolean;
}

export default function StatsPanel({ stats, loading }: StatsPanelProps) {
    if (loading) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Statistics</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="animate-pulse space-y-3">
                        <div className="h-16 bg-muted rounded" />
                        <div className="h-16 bg-muted rounded" />
                        <div className="h-16 bg-muted rounded" />
                    </div>
                </CardContent>
            </Card>
        );
    }

    if (!stats) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Statistics</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-muted-foreground">
                        Run downscaling to see statistics
                    </p>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Statistics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {stats.city && (
                    <div className="space-y-1">
                        <div className="text-xs text-muted-foreground">City</div>
                        <div className="text-sm font-medium">{stats.city}</div>
                    </div>
                )}

                {stats.date && (
                    <div className="space-y-1">
                        <div className="text-xs text-muted-foreground">Date</div>
                        <div className="text-sm font-medium">{stats.date}</div>
                    </div>
                )}

                <div className="grid grid-cols-3 gap-3">
                    <div className="p-3 border rounded-lg">
                        <div className="text-xs text-muted-foreground mb-1">Min AQI</div>
                        <div className="text-2xl font-bold">{stats.min_aqi.toFixed(0)}</div>
                    </div>
                    <div className="p-3 border rounded-lg">
                        <div className="text-xs text-muted-foreground mb-1">Mean AQI</div>
                        <div className="text-2xl font-bold">{stats.mean_aqi.toFixed(0)}</div>
                    </div>
                    <div className="p-3 border rounded-lg">
                        <div className="text-xs text-muted-foreground mb-1">Max AQI</div>
                        <div className="text-2xl font-bold">{stats.max_aqi.toFixed(0)}</div>
                    </div>
                </div>

                {stats.bounds && (
                    <div className="space-y-2">
                        <div className="text-sm font-medium">Bounding Box</div>
                        <div className="flex flex-wrap gap-2">
                            <Badge variant="secondary">N: {stats.bounds.north.toFixed(3)}°</Badge>
                            <Badge variant="secondary">S: {stats.bounds.south.toFixed(3)}°</Badge>
                            <Badge variant="secondary">E: {stats.bounds.east.toFixed(3)}°</Badge>
                            <Badge variant="secondary">W: {stats.bounds.west.toFixed(3)}°</Badge>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
