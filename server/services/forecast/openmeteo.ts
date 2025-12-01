// import fetch from "node-fetch"; // Using global fetch

export interface WeatherData {
    time: string[];
    temperature_2m: number[];
    relative_humidity_2m: number[];
    wind_speed_10m: number[];
    wind_direction_10m: number[];
    surface_pressure: number[];
    precipitation: number[];
    cloud_cover: number[];
}

// Simple in-memory cache
const cache = new Map<string, { timestamp: number; data: WeatherData }>();
const CACHE_TTL = 30 * 60 * 1000; // 30 minutes

export async function fetchWeatherForecast(lat: number, lon: number): Promise<WeatherData | null> {
    // Check cache first
    const cacheKey = `weather_${lat.toFixed(3)}_${lon.toFixed(3)}`;
    const cached = cache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
        return cached.data;
    }

    // Open-Meteo API
    // Fetch current and forecast weather data
    const params = new URLSearchParams({
        latitude: lat.toString(),
        longitude: lon.toString(),
        hourly: "temperature_2m,relative_humidity_2m,wind_speed_10m,wind_direction_10m,surface_pressure,precipitation,cloud_cover",
        forecast_days: "3" // 72 hours
    });

    const url = `https://api.open-meteo.com/v1/forecast?${params.toString()}`;

    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Open-Meteo failed: ${response.statusText}`);
        }

        const data: any = await response.json();
        const result = data.hourly;

        // Update cache
        cache.set(cacheKey, { timestamp: Date.now(), data: result });

        return result;

    } catch (error) {
        console.error("Error fetching Open-Meteo data:", error);
        return null;
    }
}
