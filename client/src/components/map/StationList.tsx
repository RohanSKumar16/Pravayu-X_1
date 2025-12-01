/**
 * Station List Component
 * Displays a list of nearby AQI monitoring stations
 */

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Search, MapPin } from "lucide-react";
import type { StationData } from "./StationPopup";

interface StationListProps {
    stations: StationData[];
    onStationClick: (station: StationData) => void;
    selectedStationId?: string;
}

export default function StationList({
    stations,
    onStationClick,
    selectedStationId
}: StationListProps) {
    const [searchQuery, setSearchQuery] = useState("");

    const filteredStations = stations.filter(station =>
        station.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <Card>
            <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center justify-between">
                    <span>Monitoring Stations</span>
                    <span className="text-xs font-normal text-muted-foreground">
                        ({filteredStations.length})
                    </span>
                </CardTitle>
            </CardHeader>

            <CardContent className="space-y-3">
                {/* Search Input */}
                <div className="relative">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search stations..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-9 h-9 text-sm"
                    />
                </div>

                {/* Station List */}
                <ScrollArea className="h-[400px] pr-4">
                    {filteredStations.length === 0 ? (
                        <div className="text-center py-8 text-sm text-muted-foreground">
                            {searchQuery ? "No stations match your search" : "No stations found"}
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {filteredStations.map((station) => (
                                <div
                                    key={station.id}
                                    className={`
                                        p-3 rounded-lg border cursor-pointer transition-all
                                        hover:bg-accent hover:shadow-md
                                        ${selectedStationId === station.id
                                            ? 'bg-accent border-primary shadow-sm'
                                            : 'bg-background'
                                        }
                                    `}
                                    onClick={() => onStationClick(station)}
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-1">
                                                <MapPin className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                                                <p className="font-medium text-sm truncate">
                                                    {station.name}
                                                </p>
                                            </div>
                                            <p className="text-xs text-muted-foreground">
                                                {station.category}
                                            </p>
                                        </div>
                                        <div
                                            className="px-2 py-1 rounded text-white text-xs font-bold flex-shrink-0"
                                            style={{ backgroundColor: station.color }}
                                        >
                                            {Math.round(station.aqi)}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </ScrollArea>
            </CardContent>
        </Card>
    );
}
