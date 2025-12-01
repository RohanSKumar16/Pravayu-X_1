import { useState, useRef, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Play, Trash2, Eye, EyeOff, Search, Info } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

import HeatmapLegend from "@/components/downscaling/HeatmapLegend";
import StatsPanel from "@/components/downscaling/StatsPanel";
import LoadingOverlay from "@/components/downscaling/LoadingOverlay";

interface DownscalingResult {
  success: boolean;
  message: string;
  city: string;
  date: string;
  min_aqi: number;
  max_aqi: number;
  mean_aqi: number;
  bounds: {
    west: number;
    south: number;
    east: number;
    north: number;
  };
  zoom_levels: number[];
  tile_count: number;
  colormap: string;
}

interface CityResult {
  name: string;
  display_name: string;
  lat: number;
  lon: number;
  country: string;
  state: string;
}

export default function DownscalingPage() {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);

  const [cityQuery, setCityQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState<CityResult | null>(null);
  const [citySuggestions, setCitySuggestions] = useState<CityResult[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const [colormap, setColormap] = useState('aqi_standard');
  const [opacity, setOpacity] = useState(0.7);
  const [showLegend, setShowLegend] = useState(true);
  const [showHeatmap, setShowHeatmap] = useState(true);
  const [stats, setStats] = useState<DownscalingResult | null>(null);
  const [loadingStage, setLoadingStage] = useState("");

  // Initialize MapLibre with free OSM tiles
  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    map.current = new maplibregl.Map({
      container: mapContainer.current,
      style: {
        version: 8,
        sources: {
          'osm': {
            type: 'raster',
            tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
            tileSize: 256,
            attribution: '© OpenStreetMap contributors'
          }
        },
        layers: [{
          id: 'osm',
          type: 'raster',
          source: 'osm'
        }]
      },
      center: [77.2, 28.6], // Delhi
      zoom: 10,
      pitch: 0,
      bearing: 0
    });

    map.current.on('load', () => {
      setMapLoaded(true);
    });

    map.current.addControl(new maplibregl.NavigationControl(), 'top-right');

    return () => {
      map.current?.remove();
    };
  }, []);

  // City search with debounce
  useEffect(() => {
    if (cityQuery.length < 2) {
      setCitySuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const response = await fetch(
          `http://localhost:8000/api/downscale/search-cities?query=${encodeURIComponent(cityQuery)}&limit=5`
        );
        const data = await response.json();

        if (data.success) {
          setCitySuggestions(data.cities);
          setShowSuggestions(true);
        }
      } catch (error) {
        console.error('Error searching cities:', error);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [cityQuery]);

  // Update heatmap layer when stats change
  useEffect(() => {
    if (!map.current || !mapLoaded || !stats) return;

    const sourceId = 'downscale-tiles';
    const layerId = 'downscale-heatmap';

    if (map.current.getLayer(layerId)) {
      map.current.removeLayer(layerId);
    }
    if (map.current.getSource(sourceId)) {
      map.current.removeSource(sourceId);
    }

    map.current.addSource(sourceId, {
      type: 'raster',
      tiles: [`http://localhost:8000/api/downscale/heatmap/{z}/{x}/{y}.png`],
      tileSize: 256,
      minzoom: 8,
      maxzoom: 15
    });

    map.current.addLayer({
      id: layerId,
      type: 'raster',
      source: sourceId,
      paint: {
        'raster-opacity': opacity
      }
    });

    const { bounds } = stats;
    map.current.fitBounds(
      [[bounds.west, bounds.south], [bounds.east, bounds.north]],
      { padding: 50, duration: 1000 }
    );

  }, [stats, mapLoaded]);

  // Update opacity
  useEffect(() => {
    if (!map.current || !mapLoaded) return;

    const layerId = 'downscale-heatmap';
    if (map.current.getLayer(layerId)) {
      map.current.setPaintProperty(layerId, 'raster-opacity', opacity);
    }
  }, [opacity, mapLoaded]);

  // Toggle heatmap visibility
  useEffect(() => {
    if (!map.current || !mapLoaded) return;

    const layerId = 'downscale-heatmap';
    if (map.current.getLayer(layerId)) {
      map.current.setLayoutProperty(
        layerId,
        'visibility',
        showHeatmap ? 'visible' : 'none'
      );
    }
  }, [showHeatmap, mapLoaded]);

  // Run automated downscaling
  const { mutate: runDownscaling, isPending, isError, error } = useMutation({
    mutationFn: async () => {
      if (!selectedCity) {
        throw new Error('Please select a city');
      }

      setLoadingStage("Fetching satellite data...");

      const response = await fetch('http://localhost:8000/api/downscale/run-auto', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          city: selectedCity.name,
          date: date,
          colormap: colormap
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Downscaling failed');
      }

      setLoadingStage("Processing rasters...");
      await new Promise(resolve => setTimeout(resolve, 500));

      setLoadingStage("Running ML downscaling...");
      await new Promise(resolve => setTimeout(resolve, 500));

      setLoadingStage("Generating heatmap tiles...");
      const result = await response.json();

      return result;
    },
    onSuccess: (data: DownscalingResult) => {
      setStats(data);
      setShowHeatmap(true);
      setLoadingStage("");
    },
    onError: () => {
      setLoadingStage("");
    }
  });

  // Clear heatmap
  const clearHeatmap = async () => {
    try {
      await fetch('http://localhost:8000/api/downscale/clear', { method: 'DELETE' });
      setStats(null);
      setShowHeatmap(false);

      if (map.current && mapLoaded) {
        const layerId = 'downscale-heatmap';
        const sourceId = 'downscale-tiles';

        if (map.current.getLayer(layerId)) {
          map.current.removeLayer(layerId);
        }
        if (map.current.getSource(sourceId)) {
          map.current.removeSource(sourceId);
        }
      }
    } catch (err) {
      console.error('Failed to clear heatmap:', err);
    }
  };

  const handleCitySelect = (city: CityResult) => {
    setSelectedCity(city);
    setCityQuery(city.display_name);
    setShowSuggestions(false);

    // Center map on selected city
    if (map.current) {
      map.current.flyTo({
        center: [city.lon, city.lat],
        zoom: 10,
        duration: 1500
      });
    }
  };

  return (
    <div className="h-screen flex flex-col bg-background">
      <LoadingOverlay visible={isPending} message={loadingStage || "Processing..."} />

      {/* Header */}
      <div className="border-b p-4">
        <h1 className="text-2xl font-bold">Automated Satellite Downscaling</h1>
        <p className="text-sm text-muted-foreground">
          AI-powered AQI downscaling from MODIS AOD and Sentinel-5P data
        </p>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar */}
        <div className="w-80 border-r p-4 overflow-y-auto space-y-4">
          {/* City Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                City Selection
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger>
                      <Info className="h-4 w-4 text-muted-foreground" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="max-w-xs">
                        Satellite data (MODIS AOD, Sentinel-5P NO₂/CO) will be automatically
                        fetched for your selected city and date.
                      </p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="relative">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search for a city..."
                    value={cityQuery}
                    onChange={(e) => setCityQuery(e.target.value)}
                    onFocus={() => citySuggestions.length > 0 && setShowSuggestions(true)}
                    className="pl-9"
                    disabled={isPending}
                  />
                </div>

                {showSuggestions && citySuggestions.length > 0 && (
                  <div className="absolute z-10 w-full mt-1 bg-background border rounded-md shadow-lg max-h-60 overflow-y-auto">
                    {citySuggestions.map((city, index) => (
                      <div
                        key={index}
                        className="px-3 py-2 hover:bg-accent cursor-pointer text-sm"
                        onClick={() => handleCitySelect(city)}
                      >
                        <div className="font-medium">{city.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {city.state && `${city.state}, `}{city.country}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {selectedCity && (
                <div className="p-2 bg-accent rounded text-sm">
                  <div className="font-medium">{selectedCity.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {selectedCity.state && `${selectedCity.state}, `}{selectedCity.country}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <label className="text-sm font-medium">Date</label>
                <Input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  max={new Date().toISOString().split('T')[0]}
                  disabled={isPending}
                />
              </div>
            </CardContent>
          </Card>

          {/* Controls */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Controls</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Color Map</label>
                <Select value={colormap} onValueChange={setColormap} disabled={isPending}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="aqi_standard">AQI Standard</SelectItem>
                    <SelectItem value="viridis">Viridis</SelectItem>
                    <SelectItem value="inferno">Inferno</SelectItem>
                    <SelectItem value="turbo">Turbo</SelectItem>
                    <SelectItem value="plasma">Plasma</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">
                  Opacity: {(opacity * 100).toFixed(0)}%
                </label>
                <Slider
                  value={[opacity]}
                  onValueChange={(v) => setOpacity(v[0])}
                  min={0}
                  max={1}
                  step={0.1}
                  disabled={isPending || !stats}
                />
              </div>

              <div className="flex gap-2">
                <Button
                  className="flex-1 gap-2"
                  onClick={() => runDownscaling()}
                  disabled={isPending || !selectedCity}
                >
                  <Play className="h-4 w-4" />
                  Run Downscaling
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setShowLegend(!showLegend)}
                  disabled={!stats}
                >
                  {showLegend ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={clearHeatmap}
                  disabled={!stats || isPending}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Error Display */}
          {isError && (
            <Alert variant="destructive">
              <AlertDescription>
                {(error as Error)?.message || 'An error occurred'}
              </AlertDescription>
            </Alert>
          )}

          {/* Statistics */}
          <StatsPanel stats={stats || undefined} loading={isPending} />
        </div>

        {/* Map Container */}
        <div className="flex-1 relative">
          <div ref={mapContainer} className="absolute inset-0" />
          {stats && <HeatmapLegend visible={showLegend} colormap={colormap} />}
        </div>
      </div>
    </div>
  );
}