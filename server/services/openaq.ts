/**
 * OpenAQ API Service
 * Centralized client for fetching real-time air quality data from OpenAQ
 */

const OPENAQ_BASE_URL = 'https://api.openaq.org/v2';
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

interface AQIData {
    aqi: number;
    dominant_pollutant: string;
    pollutants: Record<string, number>;
    timestamp: string;
    location: string;
    coordinates: {
        lat: number;
        lon: number;
    };
}

interface Station {
    id: string;
    name: string;
    lat: number;
    lon: number;
    aqi: number;
    category: string;
    color: string;
    timestamp: string;
    pollutants?: Record<string, number>;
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
 * Classify AQI value into category
 */
function classifyAQI(aqi: number): { label: string; color: string } {
    if (aqi <= 50) return { label: 'Good', color: '#2ECC71' };
    if (aqi <= 100) return { label: 'Moderate', color: '#F1C40F' };
    if (aqi <= 150) return { label: 'Unhealthy for Sensitive Groups', color: '#E67E22' };
    if (aqi <= 200) return { label: 'Unhealthy', color: '#E74C3C' };
    if (aqi <= 300) return { label: 'Very Unhealthy', color: '#8E44AD' };
    return { label: 'Hazardous', color: '#6E2C00' };
}

/**
 * Convert PM2.5 to AQI (US EPA standard)
 */
function pm25ToAQI(pm25: number): number {
    if (pm25 <= 12.0) return Math.round((50 / 12.0) * pm25);
    if (pm25 <= 35.4) return Math.round(((100 - 51) / (35.4 - 12.1)) * (pm25 - 12.1) + 51);
    if (pm25 <= 55.4) return Math.round(((150 - 101) / (55.4 - 35.5)) * (pm25 - 35.5) + 101);
    if (pm25 <= 150.4) return Math.round(((200 - 151) / (150.4 - 55.5)) * (pm25 - 55.5) + 151);
    if (pm25 <= 250.4) return Math.round(((300 - 201) / (250.4 - 150.5)) * (pm25 - 150.5) + 201);
    return Math.round(((500 - 301) / (500.4 - 250.5)) * (pm25 - 250.5) + 301);
}

/**
 * Fetch AQI data for a specific city
 */
export async function fetchAQIData(city: string): Promise<AQIData | null> {
    const cacheKey = `city:${city}`;
    const cached = getCached(cacheKey);
    if (cached) return cached;

    try {
        const url = `${OPENAQ_BASE_URL}/latest?city=${encodeURIComponent(city)}&limit=1`;
        const response = await fetch(url, {
            headers: { 'User-Agent': 'PraVayu-X/1.0' }
        });

        if (!response.ok) {
            console.error(`OpenAQ API error: ${response.status}`);
            return null;
        }

        const data: any = await response.json();

        if (!data.results || data.results.length === 0) {
            return null;
        }

        const station = data.results[0];
        const measurements = station.measurements || [];

        // Extract pollutant values
        const pollutants: Record<string, number> = {};
        let pm25Value = 0;

        measurements.forEach((m: any) => {
            const param = m.parameter.toLowerCase();
            const value = m.value;
            pollutants[param] = value;

            if (param === 'pm25') {
                pm25Value = value;
            }
        });

        // Calculate AQI from PM2.5
        const aqi = pm25Value > 0 ? pm25ToAQI(pm25Value) : 0;

        // Determine dominant pollutant (simplified - just use PM2.5)
        const dominant_pollutant = 'PM2.5';

        const result: AQIData = {
            aqi,
            dominant_pollutant,
            pollutants,
            timestamp: measurements[0]?.lastUpdated || new Date().toISOString(),
            location: station.location || city,
            coordinates: {
                lat: station.coordinates?.latitude || 0,
                lon: station.coordinates?.longitude || 0
            }
        };

        setCache(cacheKey, result);
        return result;
    } catch (error) {
        console.error('OpenAQ fetch error:', error);
        return null;
    }
}

/**
 * Fetch stations near coordinates
 */
export async function fetchStationsNearby(
    lat: number,
    lon: number,
    radius: number = 50000
): Promise<Station[]> {
    const cacheKey = `stations:${lat},${lon},${radius}`;
    const cached = getCached(cacheKey);
    if (cached) return cached;

    try {
        const url = `${OPENAQ_BASE_URL}/latest?coordinates=${lat},${lon}&radius=${radius}&limit=100`;
        const response = await fetch(url, {
            headers: { 'User-Agent': 'PraVayu-X/1.0' }
        });

        if (!response.ok) {
            console.error(`OpenAQ API error: ${response.status}`);
            return [];
        }

        const data: any = await response.json();

        if (!data.results || data.results.length === 0) {
            return [];
        }

        const stations: Station[] = data.results
            .filter((st: any) => st.measurements && st.measurements.length > 0 && st.coordinates)
            .map((st: any) => {
                const measurements = st.measurements;

                // Try to find PM2.5, fallback to PM10, then any pollutant
                let pm25Measurement = measurements.find((m: any) => m.parameter === 'pm25');
                if (!pm25Measurement) {
                    pm25Measurement = measurements.find((m: any) => m.parameter === 'pm10');
                }
                if (!pm25Measurement) {
                    pm25Measurement = measurements.find((m: any) => m.value > 0);
                }

                if (!pm25Measurement) return null;

                const pm25Value = pm25Measurement.value;
                const aqi = pm25ToAQI(pm25Value);
                const info = classifyAQI(aqi);

                // Extract all pollutants
                const pollutants: Record<string, number> = {};
                measurements.forEach((m: any) => {
                    pollutants[m.parameter] = m.value;
                });

                return {
                    id: st.id || st.location,
                    name: st.location,
                    lat: st.coordinates.latitude,
                    lon: st.coordinates.longitude,
                    aqi,
                    category: info.label,
                    color: info.color,
                    timestamp: pm25Measurement.lastUpdated || new Date().toISOString(),
                    pollutants
                };
            })
            .filter((st: any) => st !== null);

        setCache(cacheKey, stations);
        return stations;
    } catch (error) {
        console.error('OpenAQ stations fetch error:', error);
        return [];
    }
}

/**
 * Get latest measurements for a specific location
 */
export async function getLocationMeasurements(locationId: string): Promise<any> {
    const cacheKey = `location:${locationId}`;
    const cached = getCached(cacheKey);
    if (cached) return cached;

    try {
        const url = `${OPENAQ_BASE_URL}/latest?location=${encodeURIComponent(locationId)}`;
        const response = await fetch(url, {
            headers: { 'User-Agent': 'PraVayu-X/1.0' }
        });

        if (!response.ok) {
            return null;
        }

        const data: any = await response.json();

        if (!data.results || data.results.length === 0) {
            return null;
        }

        const result = data.results[0];
        setCache(cacheKey, result);
        return result;
    } catch (error) {
        console.error('OpenAQ location measurements error:', error);
        return null;
    }
}
