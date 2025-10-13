import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import AQIBadge, { getAQILevel } from "./AQIBadge";
import { MapPin } from "lucide-react";

export interface AQICardProps {
  location: string;
  aqi: number;
  timestamp?: string;
  onClick?: () => void;
}

export default function AQICard({ location, aqi, timestamp, onClick }: AQICardProps) {
  const level = getAQILevel(aqi);

  return (
    <Card
      className={`${onClick ? "cursor-pointer hover-elevate active-elevate-2" : ""}`}
      onClick={onClick}
      data-testid={`card-aqi-${location.toLowerCase().replace(/\s+/g, "-")}`}
    >
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
        <CardTitle className="text-base font-medium flex items-center gap-2">
          <MapPin className="h-4 w-4 text-muted-foreground" />
          <span data-testid={`text-location-${location.toLowerCase().replace(/\s+/g, "-")}`}>
            {location}
          </span>
        </CardTitle>
        <AQIBadge aqi={aqi} />
      </CardHeader>
      <CardContent>
        <div className="flex items-baseline gap-2">
          <div className={`text-4xl font-mono font-bold ${level.textColor.replace('text-white', 'text-foreground')}`} data-testid="text-aqi-value">
            {aqi}
          </div>
          <div className="text-sm text-muted-foreground">AQI</div>
        </div>
        {timestamp && (
          <p className="text-xs text-muted-foreground mt-2" data-testid="text-timestamp">
            Updated {timestamp}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
