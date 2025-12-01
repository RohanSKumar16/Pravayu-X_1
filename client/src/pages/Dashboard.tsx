import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
  Activity,
  TrendingUp,
  Wind,
  MapPin,
  AlertTriangle,
  Sparkles,
  ArrowRight,
  Cloud,
  Droplets
} from "lucide-react";
import { getAQICategory, formatAQI } from "@/utils/aqi";
import { Link } from "wouter";
import { motion } from "framer-motion";

interface Station {
  id: string;
  name: string;
  lat: number;
  lon: number;
  aqi: number;
  category: string;
  color: string;
  timestamp: string;
}

export default function Dashboard() {
  // Fetch real-time AQI data for major Indian cities
  const cities = [
    { name: "Delhi", lat: 28.6139, lon: 77.2090 },
    { name: "Mumbai", lat: 19.0760, lon: 72.8777 },
    { name: "Bangalore", lat: 12.9716, lon: 77.5946 },
  ];

  const { data: delhiStations, isLoading: delhiLoading } = useQuery<{ stations: Station[] }>({
    queryKey: ["/api/maps/realtime_aqi", cities[0].lat, cities[0].lon],
    queryFn: async () => {
      const response = await fetch(
        `/api/maps/realtime_aqi?lat=${cities[0].lat}&lon=${cities[0].lon}&radius=50000`
      );
      if (!response.ok) throw new Error("Failed to fetch AQI data");
      return response.json();
    },
    refetchInterval: 5 * 60 * 1000, // Refresh every 5 minutes
  });

  const { data: mumbaiStations, isLoading: mumbaiLoading } = useQuery<{ stations: Station[] }>({
    queryKey: ["/api/maps/realtime_aqi", cities[1].lat, cities[1].lon],
    queryFn: async () => {
      const response = await fetch(
        `/api/maps/realtime_aqi?lat=${cities[1].lat}&lon=${cities[1].lon}&radius=50000`
      );
      if (!response.ok) throw new Error("Failed to fetch AQI data");
      return response.json();
    },
    refetchInterval: 5 * 60 * 1000,
  });

  const { data: bangaloreStations, isLoading: bangaloreLoading } = useQuery<{ stations: Station[] }>({
    queryKey: ["/api/maps/realtime_aqi", cities[2].lat, cities[2].lon],
    queryFn: async () => {
      const response = await fetch(
        `/api/maps/realtime_aqi?lat=${cities[2].lat}&lon=${cities[2].lon}&radius=50000`
      );
      if (!response.ok) throw new Error("Failed to fetch AQI data");
      return response.json();
    },
    refetchInterval: 5 * 60 * 1000,
  });

  // Calculate average AQI for each city
  const getAverageAQI = (stations?: Station[]) => {
    if (!stations || stations.length === 0) return null;
    const sum = stations.reduce((acc, station) => acc + station.aqi, 0);
    return Math.round(sum / stations.length);
  };

  const delhiAQI = getAverageAQI(delhiStations?.stations);
  const mumbaiAQI = getAverageAQI(mumbaiStations?.stations);
  const bangaloreAQI = getAverageAQI(bangaloreStations?.stations);

  const cityData = [
    { name: "Delhi", aqi: delhiAQI, loading: delhiLoading, stations: delhiStations?.stations?.length || 0 },
    { name: "Mumbai", aqi: mumbaiAQI, loading: mumbaiLoading, stations: mumbaiStations?.stations?.length || 0 },
    { name: "Bangalore", aqi: bangaloreAQI, loading: bangaloreLoading, stations: bangaloreStations?.stations?.length || 0 },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-primary/10">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          className="mb-12"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="p-3 bg-primary/10 rounded-xl">
              <Sparkles className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                PraVayu-X Dashboard
              </h1>
              <p className="text-muted-foreground mt-1">
                Real-time air quality intelligence powered by AI
              </p>
            </div>
          </div>
        </motion.div>

        {/* City AQI Cards */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {cityData.map((city, index) => (
            <motion.div key={city.name} variants={itemVariants}>
              {city.loading ? (
                <Skeleton className="h-48 rounded-2xl" />
              ) : (
                <Card className="relative overflow-hidden hover-elevate-2 transition-all duration-300 border-2 hover:border-primary/50 rounded-2xl shadow-lg">
                  {/* Gradient Background */}
                  <div
                    className="absolute inset-0 opacity-10"
                    style={{
                      background: city.aqi
                        ? `linear-gradient(135deg, ${getAQICategory(city.aqi).color}40, ${getAQICategory(city.aqi).color}10)`
                        : 'linear-gradient(135deg, #3b82f640, #3b82f610)'
                    }}
                  />

                  <CardHeader className="relative">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-5 w-5 text-primary" />
                        <CardTitle className="text-xl">{city.name}</CardTitle>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {city.stations} stations
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="relative">
                    {city.aqi !== null ? (
                      <>
                        <div className="flex items-baseline gap-2 mb-3">
                          <div className="text-5xl font-bold" style={{ color: getAQICategory(city.aqi).color }}>
                            {formatAQI(city.aqi)}
                          </div>
                          <div className="text-sm text-muted-foreground">AQI</div>
                        </div>
                        <div
                          className="inline-block px-3 py-1 rounded-full text-sm font-medium"
                          style={{
                            backgroundColor: `${getAQICategory(city.aqi).color}20`,
                            color: getAQICategory(city.aqi).color
                          }}
                        >
                          {getAQICategory(city.aqi).label}
                        </div>
                        <p className="text-xs text-muted-foreground mt-3">
                          {getAQICategory(city.aqi).healthMessage.substring(0, 80)}...
                        </p>
                      </>
                    ) : (
                      <div className="text-muted-foreground">No data available</div>
                    )}
                  </CardContent>
                </Card>
              )}
            </motion.div>
          ))}
        </motion.div>

        {/* Quick Stats */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={itemVariants}>
            <Card className="hover-elevate transition-all duration-300 rounded-xl">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Stations</CardTitle>
                <Activity className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-primary">
                  {(delhiStations?.stations?.length || 0) +
                    (mumbaiStations?.stations?.length || 0) +
                    (bangaloreStations?.stations?.length || 0)}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Monitoring air quality
                </p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={itemVariants}>
            <Card className="hover-elevate transition-all duration-300 rounded-xl">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg National AQI</CardTitle>
                <TrendingUp className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {delhiAQI && mumbaiAQI && bangaloreAQI
                    ? Math.round((delhiAQI + mumbaiAQI + bangaloreAQI) / 3)
                    : "--"}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Across major cities
                </p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={itemVariants}>
            <Card className="hover-elevate transition-all duration-300 rounded-xl">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Dominant Pollutant</CardTitle>
                <Wind className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">PM2.5</div>
                <p className="text-xs text-muted-foreground mt-1">
                  Fine particulate matter
                </p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={itemVariants}>
            <Card className="hover-elevate transition-all duration-300 rounded-xl">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Alert Level</CardTitle>
                <AlertTriangle className="h-4 w-4 text-orange-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-500">
                  {delhiAQI && delhiAQI > 150 ? "High" : "Moderate"}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {delhiAQI && delhiAQI > 150 ? "Take precautions" : "Normal conditions"}
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>

        {/* Feature Cards */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Map Feature */}
          <motion.div variants={itemVariants}>
            <Link href="/map">
              <Card className="h-full hover-elevate-2 transition-all duration-300 cursor-pointer group border-2 hover:border-primary/50 rounded-2xl shadow-lg">
                <CardHeader>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-primary/10 rounded-lg group-hover:bg-primary/20 transition-colors">
                      <MapPin className="h-6 w-6 text-primary" />
                    </div>
                    <CardTitle className="text-xl">Interactive Map</CardTitle>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Explore real-time AQI data, pollution heatmaps, and safe routing
                  </p>
                </CardHeader>
                <CardContent>
                  <Button variant="ghost" className="w-full justify-between group-hover:bg-primary/10">
                    Explore Map
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </CardContent>
              </Card>
            </Link>
          </motion.div>

          {/* Forecasting Feature */}
          <motion.div variants={itemVariants}>
            <Link href="/forecasting">
              <Card className="h-full hover-elevate-2 transition-all duration-300 cursor-pointer group border-2 hover:border-primary/50 rounded-2xl shadow-lg">
                <CardHeader>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-primary/10 rounded-lg group-hover:bg-primary/20 transition-colors">
                      <TrendingUp className="h-6 w-6 text-primary" />
                    </div>
                    <CardTitle className="text-xl">AI Forecasting</CardTitle>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    24-48 hour AQI predictions powered by XGBoost ML model
                  </p>
                </CardHeader>
                <CardContent>
                  <Button variant="ghost" className="w-full justify-between group-hover:bg-primary/10">
                    View Forecast
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </CardContent>
              </Card>
            </Link>
          </motion.div>

          {/* Downscaling Feature */}
          <motion.div variants={itemVariants}>
            <Link href="/downscaling">
              <Card className="h-full hover-elevate-2 transition-all duration-300 cursor-pointer group border-2 hover:border-primary/50 rounded-2xl shadow-lg">
                <CardHeader>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-primary/10 rounded-lg group-hover:bg-primary/20 transition-colors">
                      <Cloud className="h-6 w-6 text-primary" />
                    </div>
                    <CardTitle className="text-xl">Satellite Downscaling</CardTitle>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    High-resolution AQI from NASA MODIS and Sentinel-5P data
                  </p>
                </CardHeader>
                <CardContent>
                  <Button variant="ghost" className="w-full justify-between group-hover:bg-primary/10">
                    Start Downscaling
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </CardContent>
              </Card>
            </Link>
          </motion.div>

          {/* Hotspots Feature */}
          <motion.div variants={itemVariants}>
            <Link href="/hotspots">
              <Card className="h-full hover-elevate-2 transition-all duration-300 cursor-pointer group border-2 hover:border-primary/50 rounded-2xl shadow-lg">
                <CardHeader>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-primary/10 rounded-lg group-hover:bg-primary/20 transition-colors">
                      <AlertTriangle className="h-6 w-6 text-primary" />
                    </div>
                    <CardTitle className="text-xl">Pollution Hotspots</CardTitle>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Identify and analyze high pollution zones in your area
                  </p>
                </CardHeader>
                <CardContent>
                  <Button variant="ghost" className="w-full justify-between group-hover:bg-primary/10">
                    View Hotspots
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </CardContent>
              </Card>
            </Link>
          </motion.div>

          {/* Real-time AQI Feature */}
          <motion.div variants={itemVariants}>
            <Link href="/realtime">
              <Card className="h-full hover-elevate-2 transition-all duration-300 cursor-pointer group border-2 hover:border-primary/50 rounded-2xl shadow-lg">
                <CardHeader>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-primary/10 rounded-lg group-hover:bg-primary/20 transition-colors">
                      <Activity className="h-6 w-6 text-primary" />
                    </div>
                    <CardTitle className="text-xl">Real-time Monitoring</CardTitle>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Live AQI data from monitoring stations across India
                  </p>
                </CardHeader>
                <CardContent>
                  <Button variant="ghost" className="w-full justify-between group-hover:bg-primary/10">
                    View Stations
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </CardContent>
              </Card>
            </Link>
          </motion.div>

          {/* Sources Feature */}
          <motion.div variants={itemVariants}>
            <Link href="/sources">
              <Card className="h-full hover-elevate-2 transition-all duration-300 cursor-pointer group border-2 hover:border-primary/50 rounded-2xl shadow-lg">
                <CardHeader>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-primary/10 rounded-lg group-hover:bg-primary/20 transition-colors">
                      <Droplets className="h-6 w-6 text-primary" />
                    </div>
                    <CardTitle className="text-xl">Pollution Sources</CardTitle>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Analyze pollution source composition and health impacts
                  </p>
                </CardHeader>
                <CardContent>
                  <Button variant="ghost" className="w-full justify-between group-hover:bg-primary/10">
                    Analyze Sources
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </CardContent>
              </Card>
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
