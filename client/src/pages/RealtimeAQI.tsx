import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Activity, MapPin, Clock, Wind } from "lucide-react";
import { motion } from "framer-motion";
import { getAQICategory, formatAQI } from "@/utils/aqi";

interface Station {
  id: string;
  name: string;
  lat: number;
  lon: number;
  aqi: number;
  category: string;
  color: string;
  timestamp: string;
  pollutants: Record<string, number>;
}

export default function RealtimeAQI() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState({ name: "Delhi", lat: 28.6139, lon: 77.2090 });

  const { data: stationsData, isLoading, refetch } = useQuery<{ stations: Station[] }>({
    queryKey: ["/api/maps/realtime_aqi", selectedCity.lat, selectedCity.lon],
    queryFn: async () => {
      const response = await fetch(
        `/api/maps/realtime_aqi?lat=${selectedCity.lat}&lon=${selectedCity.lon}&radius=100000`
      );
      if (!response.ok) throw new Error("Failed to fetch stations");
      return response.json();
    },
    refetchInterval: 5 * 60 * 1000, // Auto-refresh every 5 minutes
  });

  const filteredStations = stationsData?.stations.filter(station =>
    station.name.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMinutes = Math.floor((now.getTime() - date.getTime()) / 60000);
    if (diffMinutes < 1) return "Just now";
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-primary/10">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="p-3 bg-primary/10 rounded-xl">
              <Activity className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                Real-time AQI Monitoring
              </h1>
              <p className="text-muted-foreground mt-1">
                Live air quality data from monitoring stations across India
              </p>
            </div>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card className="hover-elevate transition-all duration-300">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Active Stations</p>
                  <p className="text-2xl font-bold text-primary">{stationsData?.stations.length || 0}</p>
                </div>
                <MapPin className="h-8 w-8 text-primary/20" />
              </div>
            </CardContent>
          </Card>

          <Card className="hover-elevate transition-all duration-300">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Avg AQI</p>
                  <p className="text-2xl font-bold">
                    {stationsData?.stations.length
                      ? Math.round(stationsData.stations.reduce((sum, s) => sum + s.aqi, 0) / stationsData.stations.length)
                      : "--"}
                  </p>
                </div>
                <Activity className="h-8 w-8 text-primary/20" />
              </div>
            </CardContent>
          </Card>

          <Card className="hover-elevate transition-all duration-300">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Last Update</p>
                  <p className="text-2xl font-bold">5m ago</p>
                </div>
                <Clock className="h-8 w-8 text-primary/20" />
              </div>
            </CardContent>
          </Card>

          <Card className="hover-elevate transition-all duration-300">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Dominant</p>
                  <p className="text-2xl font-bold">PM2.5</p>
                </div>
                <Wind className="h-8 w-8 text-primary/20" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search stations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
          </CardContent>
        </Card>

        {/* Stations Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="h-48 rounded-2xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredStations.map((station, index) => (
              <motion.div
                key={station.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className="hover-elevate-2 transition-all duration-300 border-2 hover:border-primary/50 rounded-2xl">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-base truncate">{station.name}</CardTitle>
                        <p className="text-xs text-muted-foreground mt-1">{formatTimestamp(station.timestamp)}</p>
                      </div>
                      <Badge
                        style={{
                          backgroundColor: station.color,
                          color: "white",
                        }}
                        className="flex-shrink-0"
                      >
                        {formatAQI(station.aqi)}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div
                        className="px-3 py-1.5 rounded-lg text-sm font-medium text-center"
                        style={{
                          backgroundColor: `${station.color}20`,
                          color: station.color,
                        }}
                      >
                        {station.category}
                      </div>

                      {/* Pollutants */}
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        {Object.entries(station.pollutants).slice(0, 4).map(([pollutant, value]) => (
                          <div key={pollutant} className="flex justify-between p-2 bg-accent rounded">
                            <span className="font-medium">{pollutant.toUpperCase()}</span>
                            <span className="text-muted-foreground">{Math.round(value)}</span>
                          </div>
                        ))}
                      </div>

                      <p className="text-xs text-muted-foreground">
                        {getAQICategory(station.aqi).healthMessage.substring(0, 100)}...
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}

        {filteredStations.length === 0 && !isLoading && (
          <Card className="p-12 text-center">
            <Activity className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <p className="text-muted-foreground">No stations found</p>
          </Card>
        )}
      </div>
    </div>
  );
}
