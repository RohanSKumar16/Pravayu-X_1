/**
 * Open-Meteo API Service
 * Fetch weather and air quality forecast data
 */

const OPEN_METEO_BASE_URL = 'https://api.open-meteo.com/v1';
const CACHE_DURATION = 10 * 60 * 1000; // 10 minutes

interface WeatherData {
    temperature: number;
    humidity: number;
    windSpeed: number;
    windDirection: number;
    precipitation: number;
    timestamp: string;
}

interface AirQualityForecast {
    timestamp: string;
    pm25: number;
    pm10: number;
    no2: number;
    o3: number;
    so2: number;
    co: number;
}

// Simple in-memory cache
const cache = new Map<string, { data: any; timestamp: number }>();

function getCached(key: string): any | null {
    const cached = cache.get(key);
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
        return cached.data;
    }
    cache.delete(key);
    return null;
}

function setCache(key: string, data: any): void {
    cache.set(key, { data, timestamp: Date.now() });
}

/**
 * Fetch current weather data
 */
export async function fetchWeatherData(lat: number, lon: number): Promise<WeatherData | null> {
    const cacheKey = `weather:${lat},${lon}`;
    const cached = getCached(cacheKey);
    if (cached) return cached;

    try {
        const url = `${OPEN_METEO_BASE_URL}/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,windspeed_10m,winddirection_10m,precipitation&timezone=auto`;

        const response = await fetch(url);

        if (!response.ok) {
            console.error(`Open-Meteo API error: ${response.status}`);
            return null;
        }

        const data: any = await response.json();

        if (!data.current) {
            return null;
        }

        const result: WeatherData = {
            temperature: data.current.temperature_2m || 0,
            humidity: data.current.relative_humidity_2m || 0,
            windSpeed: data.current.windspeed_10m || 0,
            windDirection: data.current.winddirection_10m || 0,
            precipitation: data.current.precipitation || 0,
            timestamp: data.current.time || new Date().toISOString()
        };

        setCache(cacheKey, result);
        return result;
    } catch (error) {
        console.error('Open-Meteo weather fetch error:', error);
        return null;
    }
}

/**
 * Fetch air quality forecast
 */
export async function fetchAirQualityForecast(
    lat: number,
    lon: number,
    hours: number = 48
): Promise<AirQualityForecast[]> {
    const cacheKey = `airquality:${lat},${lon},${hours}`;
    const cached = getCached(cacheKey);
    if (cached) return cached;

    try {
        const url = `${OPEN_METEO_BASE_URL}/air-quality?latitude=${lat}&longitude=${lon}&hourly=pm10,pm2_5,nitrogen_dioxide,ozone,sulphur_dioxide,carbon_monoxide&forecast_days=${Math.ceil(hours / 24)}&timezone=auto`;

        const response = await fetch(url);

        if (!response.ok) {
            console.error(`Open-Meteo Air Quality API error: ${response.status}`);
            return [];
        }

        const data: any = await response.json();

        if (!data.hourly) {
            return [];
        }

        const forecasts: AirQualityForecast[] = [];
        const maxIndex = Math.min(hours, data.hourly.time.length);

        for (let i = 0; i < maxIndex; i++) {
            forecasts.push({
                timestamp: data.hourly.time[i],
                pm25: data.hourly.pm2_5?.[i] || 0,
                pm10: data.hourly.pm10?.[i] || 0,
                no2: data.hourly.nitrogen_dioxide?.[i] || 0,
                o3: data.hourly.ozone?.[i] || 0,
                so2: data.hourly.sulphur_dioxide?.[i] || 0,
                co: data.hourly.carbon_monoxide?.[i] || 0
            });
        }

        setCache(cacheKey, forecasts);
        return forecasts;
    } catch (error) {
        console.error('Open-Meteo air quality forecast error:', error);
        return [];
    }
}

/**
 * Fetch weather forecast
 */
export async function fetchWeatherForecast(
    lat: number,
    lon: number,
    hours: number = 48
): Promise<any[]> {
    const cacheKey = `weatherforecast:${lat},${lon},${hours}`;
    const cached = getCached(cacheKey);
    if (cached) return cached;

    try {
        const days = Math.ceil(hours / 24);
        const url = `${OPEN_METEO_BASE_URL}/forecast?latitude=${lat}&longitude=${lon}&hourly=temperature_2m,relative_humidity_2m,windspeed_10m,winddirection_10m,precipitation&forecast_days=${days}&timezone=auto`;

        const response = await fetch(url);

        if (!response.ok) {
            console.error(`Open-Meteo Forecast API error: ${response.status}`);
            return [];
        }

        const data: any = await response.json();

        if (!data.hourly) {
            return [];
        }

        const forecasts: any[] = [];
        const maxIndex = Math.min(hours, data.hourly.time.length);

        for (let i = 0; i < maxIndex; i++) {
            forecasts.push({
                timestamp: data.hourly.time[i],
                temperature: data.hourly.temperature_2m?.[i] || 0,
                humidity: data.hourly.relative_humidity_2m?.[i] || 0,
                windSpeed: data.hourly.windspeed_10m?.[i] || 0,
                windDirection: data.hourly.winddirection_10m?.[i] || 0,
                precipitation: data.hourly.precipitation?.[i] || 0
            });
        }

        setCache(cacheKey, forecasts);
        return forecasts;
    } catch (error) {
        console.error('Open-Meteo weather forecast error:', error);
        return [];
    }
}

/**
 * Fetch combined weather and air quality data
 */
export async function fetchCombinedForecast(
    lat: number,
    lon: number,
    hours: number = 48
): Promise<any[]> {
    try {
        const [weatherForecast, airQualityForecast] = await Promise.all([
            fetchWeatherForecast(lat, lon, hours),
            fetchAirQualityForecast(lat, lon, hours)
        ]);

        // Merge the two datasets by timestamp
        const combined = weatherForecast.map((weather, index) => ({
            ...weather,
            ...(airQualityForecast[index] || {})
        }));

        return combined;
    } catch (error) {
        console.error('Combined forecast error:', error);
        return [];
    }
}
