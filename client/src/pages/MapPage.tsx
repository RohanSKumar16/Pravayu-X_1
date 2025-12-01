/**
 * Map Page - Complete Rebuild
 * Premium blue-themed map with AQI stations, heatmaps, and pollution-aware routing
 */

import { useState, useEffect, useRef } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, MapPin, Route, Layers, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// Components
import CitySearch from "@/components/map/CitySearch";
import AQIStationMarkers, { type AQIStation } from "@/components/map/AQIStationMarkers";
import StationList from "@/components/map/StationList";
import AQIGradientLegend from "@/components/map/AQIGradientLegend";
import HeatmapLayer from "@/components/map/HeatmapLayer";
import LayerControl from "@/components/map/LayerControl";
import RouteLayer, { type RouteData } from "@/components/map/RouteLayer";
import RouteSidebar from "@/components/map/RouteSidebar";
import MapErrorBanner from "@/components/map/MapErrorBanner";

// Utils
import { createMap, addNavigationControls, smoothFlyTo } from "@/utils/maplibre";
import type { GeocodingResult } from "@/utils/geocoding";

export default function MapPage() {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);

  // Map state
  const [mapLoaded, setMapLoaded] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<GeocodingResult | null>(null);

  // Station state
  const [stations, setStations] = useState<AQIStation[]>([]);
  const [selectedStationId, setSelectedStationId] = useState<string | undefined>();
  const [loadingStations, setLoadingStations] = useState(false);

  // Routing state
  const [routes, setRoutes] = useState<RouteData[]>([]);
  const [selectedRoute, setSelectedRoute] = useState(0);
  const [startLocation, setStartLocation] = useState("");
  const [endLocation, setEndLocation] = useState("");
  const [routingLoading, setRoutingLoading] = useState(false);

  // Layer state
  const [showStations, setShowStations] = useState(true);
  const [showDownscaling, setShowDownscaling] = useState(false);
  const [showNASA, setShowNASA] = useState(false);
  const [showSentinel, setShowSentinel] = useState(false);
  const [heatmapOpacity, setHeatmapOpacity] = useState(0.7);

  // UI state
  const [error, setError] = useState<string | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState("explore");


  const { toast } = useToast();

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    map.current = createMap(mapContainer.current);
    addNavigationControls(map.current);

    map.current.on("load", () => {
      setMapLoaded(true);
      console.log("Map loaded successfully");
    });

    return () => {
      map.current?.remove();
      map.current = null;
    };
  }, []);

  // Fetch AQI stations
  const fetchAQIStations = async (lat: number, lon: number) => {
    setLoadingStations(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/maps/realtime_aqi?lat=${lat}&lon=${lon}&radius=100000`
      );

      if (!response.ok) {
        throw new Error("Failed to fetch AQI data");
      }

      const data = await response.json();

      if (data.stations && data.stations.length > 0) {
        setStations(data.stations);
        toast({
          title: "AQI Data Loaded",
          description: `Found ${data.stations.length} monitoring stations`
        });
      } else {
        setStations([]);
        setError("No AQI stations found in this area");
      }
    } catch (err) {
      console.error("Error fetching AQI stations:", err);
      setError("Failed to load AQI data");
      setStations([]);
    } finally {
      setLoadingStations(false);
    }
  };

  // Handle city selection
  const handleCitySelect = (location: GeocodingResult) => {
    setSelectedLocation(location);
    setError(null);

    if (map.current) {
      smoothFlyTo(map.current, [location.lon, location.lat], 11);
    }

    // Fetch AQI data
    fetchAQIStations(location.lat, location.lon);
  };

  // Handle station click
  const handleStationClick = (station: AQIStation) => {
    setSelectedStationId(station.id);
    if (map.current) {
      smoothFlyTo(map.current, [station.lon, station.lat], 13);
    }
  };

  // Calculate routes
  const calculateRoutes = async () => {
    if (!startLocation || !endLocation) {
      setError("Please enter both start and destination");
      return;
    }

    setRoutingLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/routing/calculate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          start: startLocation,
          end: endLocation
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Routing failed");
      }

      const data = await response.json();

      if (data.routes && data.routes.length > 0) {
        setRoutes(data.routes);
        setSelectedRoute(0);
        toast({
          title: "Routes Calculated",
          description: `Found ${data.routes.length} route(s)`
        });
      } else {
        setError("No routes found");
      }
    } catch (err: any) {
      console.error("Routing error:", err);
      setError(err.message || "Failed to calculate routes");
    } finally {
      setRoutingLoading(false);
    }
  };

  // Clear routes
  const clearRoutes = () => {
    setRoutes([]);
    setStartLocation("");
    setEndLocation("");
  };

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden">
      {/* Map Error Banner */}
      <MapErrorBanner error={error} onDismiss={() => setError(null)} />

      {/* Left Sidebar */}
      <div
        className={`
                    bg-card border-r overflow-y-auto transition-all duration-300
                    ${sidebarCollapsed ? 'w-0' : 'w-96'}
                `}
      >
        {!sidebarCollapsed && (
          <div className="p-6 space-y-6">
            {/* Header */}
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-2xl font-bold mb-2">Real-Time AQI Map</h1>
                <p className="text-sm text-muted-foreground">
                  Explore air quality and plan safe routes
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSidebarCollapsed(true)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            {/* Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">

              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="explore">
                  <MapPin className="h-4 w-4 mr-1" />
                  Explore
                </TabsTrigger>
                <TabsTrigger value="routing">
                  <Route className="h-4 w-4 mr-1" />
                  Routing
                </TabsTrigger>
                <TabsTrigger value="layers">
                  <Layers className="h-4 w-4 mr-1" />
                  Layers
                </TabsTrigger>
              </TabsList>

              {/* Explore Tab */}
              <TabsContent value="explore" className="space-y-4">
                {/* City Search */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Search Location</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CitySearch
                      onSelect={handleCitySelect}
                      disabled={loadingStations}
                    />
                    {selectedLocation && (
                      <div className="mt-3 p-2 bg-accent rounded text-sm">
                        <div className="font-medium">{selectedLocation.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {selectedLocation.displayName}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* AQI Legend */}
                <AQIGradientLegend />

                {/* Stations List */}
                {stations.length > 0 && (
                  <StationList
                    stations={stations}
                    onStationClick={handleStationClick}
                    selectedStationId={selectedStationId}
                  />
                )}

                {loadingStations && (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                  </div>
                )}
              </TabsContent>

              {/* Routing Tab */}
              <TabsContent value="routing" className="space-y-4">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Safe Route Planning</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Start Location</label>
                      <Input
                        placeholder="Enter start address..."
                        value={startLocation}
                        onChange={(e) => setStartLocation(e.target.value)}
                        disabled={routingLoading}
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Destination</label>
                      <Input
                        placeholder="Enter destination..."
                        value={endLocation}
                        onChange={(e) => setEndLocation(e.target.value)}
                        disabled={routingLoading}
                      />
                    </div>

                    <div className="flex gap-2">
                      <Button
                        onClick={calculateRoutes}
                        disabled={routingLoading || !startLocation || !endLocation}
                        className="flex-1"
                      >
                        {routingLoading ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Calculating...
                          </>
                        ) : (
                          "Calculate Routes"
                        )}
                      </Button>
                      {routes.length > 0 && (
                        <Button variant="outline" onClick={clearRoutes}>
                          Clear
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Layers Tab */}
              <TabsContent value="layers" className="space-y-4">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Map Layers</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs text-muted-foreground">
                      Use the floating layer control panel on the map to toggle layers.
                    </p>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        )}
      </div>

      {/* Collapse Button (when sidebar is collapsed) */}
      {sidebarCollapsed && (
        <Button
          className="absolute top-4 left-4 z-10"
          onClick={() => setSidebarCollapsed(false)}
        >
          <Layers className="h-4 w-4 mr-2" />
          Show Panel
        </Button>
      )}

      {/* Map Container */}
      <div className="flex-1 relative">
        <div ref={mapContainer} className="absolute inset-0" />

        {/* Layer Control */}
        {mapLoaded && !sidebarCollapsed && (
          <LayerControl
            showStations={showStations}
            showDownscaling={showDownscaling}
            showNASA={showNASA}
            showSentinel={showSentinel}
            opacity={heatmapOpacity}
            onToggleStations={setShowStations}
            onToggleDownscaling={setShowDownscaling}
            onToggleNASA={setShowNASA}
            onToggleSentinel={setShowSentinel}
            onOpacityChange={setHeatmapOpacity}
          />
        )}

        {/* Map Components */}
        {mapLoaded && (
          <>
            {showStations && (
              <AQIStationMarkers
                map={map.current}
                stations={stations}
                onStationClick={handleStationClick}
              />
            )}

            <HeatmapLayer
              map={map.current}
              showDownscaling={showDownscaling}
              showNASA={showNASA}
              showSentinel={showSentinel}
              opacity={heatmapOpacity}
            />

            <RouteLayer
              map={map.current}
              routes={routes}
              selectedRoute={selectedRoute}
              onRouteClick={setSelectedRoute}
            />

            {routes.length > 0 && (
              <RouteSidebar
                routes={routes}
                selectedRoute={selectedRoute}
                onSelectRoute={setSelectedRoute}
                onClose={clearRoutes}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
