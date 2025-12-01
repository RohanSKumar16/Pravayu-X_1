// import fetch from "node-fetch"; // Using global fetch

interface AQIData {
    pm25?: number;
    pm10?: number;
    no2?: number;
    o3?: number;
    so2?: number;
    co?: number;
    timestamp: string;
}

// Simple in-memory cache
const cache = new Map<string, { timestamp: number; data: AQIData[] }>();
const CACHE_TTL = 30 * 60 * 1000; // 30 minutes

/**
 * Fetch historical AQI data with retry logic and caching
 */
export async function fetchHistoricalAQI(lat: number, lon: number, days: number = 7): Promise<AQIData[]> {
    // Check cache first
    const cacheKey = `aqi_${lat.toFixed(3)}_${lon.toFixed(3)}_${days}`;
    const cached = cache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
        return cached.data;
    }

    // Switched to Open-Meteo Air Quality API (OpenAQ v2 is deprecated)
    const params = new URLSearchParams({
        latitude: lat.toString(),
        longitude: lon.toString(),
        hourly: "pm10,pm2_5,nitrogen_dioxide,ozone,sulphur_dioxide,carbon_monoxide",
        past_days: days.toString(),
        forecast_days: "0" // We only want history here
    });

    const url = `https://air-quality-api.open-meteo.com/v1/air-quality?${params.toString()}`;

    // Retry logic
    let retries = 3;
    while (retries > 0) {
        try {
            const response = await fetch(url);

            if (response.status === 429) {
                // Rate limited, wait and retry
                await new Promise(resolve => setTimeout(resolve, 1000));
                retries--;
                continue;
            }

            if (!response.ok) {
                console.warn(`Open-Meteo AQ fetch failed: ${response.statusText}`);
                return [];
            }

            const data: any = await response.json();
            const hourly = data.hourly;

            if (!hourly) return [];

            const result: AQIData[] = [];
            const len = hourly.time.length;

            for (let i = 0; i < len; i++) {
                result.push({
                    timestamp: hourly.time[i],
                    pm25: hourly.pm2_5[i],
                    pm10: hourly.pm10[i],
                    no2: hourly.nitrogen_dioxide[i],
                    o3: hourly.ozone[i],
                    so2: hourly.sulphur_dioxide[i],
                    co: hourly.carbon_monoxide[i]
                });
            }

            // Update cache
            cache.set(cacheKey, { timestamp: Date.now(), data: result });

            return result;

        } catch (error) {
            console.error("Error fetching Open-Meteo AQ data:", error);
            retries--;
            if (retries === 0) return [];
            await new Promise(resolve => setTimeout(resolve, 1000));
        }
    }

    return [];
}

export async function fetchCurrentAQI(lat: number, lon: number): Promise<AQIData | null> {
    // Fetch last 1 day to get current
    const history = await fetchHistoricalAQI(lat, lon, 1);
    // Return the last available data point (current hour)
    return history.length > 0 ? history[history.length - 1] : null;
}
