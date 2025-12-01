import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, TrendingUp, MapPin, Info } from "lucide-react";
import { motion } from "framer-motion";

export default function Hotspots() {
  const [threshold, setThreshold] = useState(150);

  // Sample hotspot data (in production, fetch from API)
  const hotspots = [
    { id: 1, name: "Anand Vihar", lat: 28.6469, lon: 77.3162, aqi: 287, severity: "High", pollutants: ["PM2.5", "PM10"] },
    { id: 2, name: "Rohini", lat: 28.7436, lon: 77.0669, aqi: 245, severity: "High", pollutants: ["PM2.5", "NO2"] },
    { id: 3, name: "Dwarka", lat: 28.5921, lon: 77.0460, aqi: 198, severity: "Medium", pollutants: ["PM10", "CO"] },
    { id: 4, name: "Punjabi Bagh", lat: 28.6692, lon: 77.1317, aqi: 176, severity: "Medium", pollutants: ["PM2.5"] },
  ];

  const getSeverityColor = (severity: string) => {
    if (severity === "High") return "text-red-500 bg-red-500/10 border-red-500/20";
    if (severity === "Medium") return "text-orange-500 bg-orange-500/10 border-orange-500/20";
    return "text-yellow-500 bg-yellow-500/10 border-yellow-500/20";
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
            <div className="p-3 bg-red-500/10 rounded-xl">
              <AlertTriangle className="h-8 w-8 text-red-500" />
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-red-500 to-orange-500 bg-clip-text text-transparent">
                Pollution Hotspots
              </h1>
              <p className="text-muted-foreground mt-1">
                Identify and analyze high pollution zones
              </p>
            </div>
          </div>
        </motion.div>

        {/* Alert Banner */}
        <Card className="mb-6 border-red-500/20 bg-red-500/5">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-red-500">High Pollution Alert</p>
                <p className="text-sm text-muted-foreground mt-1">
                  {hotspots.length} hotspots detected with AQI above {threshold}. Avoid outdoor activities in these areas.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card className="hover-elevate transition-all duration-300">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Hotspots</p>
                  <p className="text-3xl font-bold text-red-500">{hotspots.length}</p>
                </div>
                <MapPin className="h-8 w-8 text-red-500/20" />
              </div>
            </CardContent>
          </Card>

          <Card className="hover-elevate transition-all duration-300">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Highest AQI</p>
                  <p className="text-3xl font-bold text-red-500">{Math.max(...hotspots.map(h => h.aqi))}</p>
                </div>
                <TrendingUp className="h-8 w-8 text-red-500/20" />
              </div>
            </CardContent>
          </Card>

          <Card className="hover-elevate transition-all duration-300">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">High Severity</p>
                  <p className="text-3xl font-bold text-red-500">
                    {hotspots.filter(h => h.severity === "High").length}
                  </p>
                </div>
                <AlertTriangle className="h-8 w-8 text-red-500/20" />
              </div>
            </CardContent>
          </Card>

          <Card className="hover-elevate transition-all duration-300">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Avg AQI</p>
                  <p className="text-3xl font-bold text-orange-500">
                    {Math.round(hotspots.reduce((sum, h) => sum + h.aqi, 0) / hotspots.length)}
                  </p>
                </div>
                <Info className="h-8 w-8 text-orange-500/20" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Hotspots List */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {hotspots.map((hotspot, index) => (
            <motion.div
              key={hotspot.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className={`hover-elevate-2 transition-all duration-300 border-2 ${getSeverityColor(hotspot.severity)}`}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{hotspot.name}</CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        {hotspot.lat.toFixed(4)}, {hotspot.lon.toFixed(4)}
                      </p>
                    </div>
                    <Badge variant="outline" className={getSeverityColor(hotspot.severity)}>
                      {hotspot.severity}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* AQI Display */}
                  <div className="flex items-center justify-between p-4 bg-accent rounded-lg">
                    <span className="text-sm font-medium">Current AQI</span>
                    <span className="text-3xl font-bold text-red-500">{hotspot.aqi}</span>
                  </div>

                  {/* Contributing Pollutants */}
                  <div>
                    <p className="text-sm font-medium mb-2">Contributing Pollutants</p>
                    <div className="flex flex-wrap gap-2">
                      {hotspot.pollutants.map((pollutant) => (
                        <Badge key={pollutant} variant="secondary">
                          {pollutant}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Health Warning */}
                  <div className="p-3 bg-red-500/10 rounded-lg border border-red-500/20">
                    <p className="text-xs text-red-500 font-medium">
                      ⚠️ Health Alert: Avoid prolonged outdoor exposure. Sensitive groups should stay indoors.
                    </p>
                  </div>

                  <Button variant="outline" className="w-full">
                    View on Map
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}