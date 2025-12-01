/**
 * Routing Service
 * Calculate routes with AQI exposure scoring using OpenRouteService
 */

const ORS_BASE_URL = 'https://api.openrouteservice.org/v2';

interface Coordinates {
    lat: number;
    lon: number;
}

interface RouteResponse {
    type: 'safe' | 'moderate' | 'dangerous';
    coordinates: [number, number][];
    distance: number;
    duration: number;
    exposureScore: number;
}

/**
 * Geocode address to coordinates using Nominatim
 */
async function geocodeAddress(address: string): Promise<Coordinates | null> {
    try {
        const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1`;
        const response = await fetch(url, {
            headers: { 'User-Agent': 'PraVayu-X/1.0' }
        });

        const data: any = await response.json();

        if (data && data.length > 0) {
            return {
                lat: parseFloat(data[0].lat),
                lon: parseFloat(data[0].lon)
            };
        }

        return null;
    } catch (error) {
        console.error('Geocoding error:', error);
        return null;
    }
}

/**
 * Get route from OpenRouteService
 */
async function getORSRoute(start: Coordinates, end: Coordinates): Promise<any> {
    const apiKey = process.env.ORS_API_KEY;

    if (!apiKey) {
        throw new Error('ORS_API_KEY not configured. Please add it to your .env file.');
    }

    try {
        const url = `${ORS_BASE_URL}/directions/driving-car`;
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Authorization': apiKey,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({
                coordinates: [
                    [start.lon, start.lat],
                    [end.lon, end.lat]
                ],
                format: 'geojson',
                instructions: false,
                alternative_routes: {
                    target_count: 3,
                    weight_factor: 1.4,
                    share_factor: 0.6
                }
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`ORS API error: ${response.status} - ${errorText}`);
        }

        return await response.json();
    } catch (error) {
        console.error('ORS routing error:', error);
        throw error;
    }
}

/**
 * Sample AQI along route
 */
async function sampleAQIAlongRoute(coordinates: [number, number][]): Promise<number[]> {
    const aqiValues: number[] = [];

    // Sample every 10th point to reduce API calls
    const samplingInterval = Math.max(1, Math.floor(coordinates.length / 10));

    for (let i = 0; i < coordinates.length; i += samplingInterval) {
        const [lon, lat] = coordinates[i];

        try {
            // Try to get AQI from OpenAQ
            const response = await fetch(
                `https://api.openaq.org/v2/latest?coordinates=${lat},${lon}&radius=10000&limit=1`,
                { headers: { 'User-Agent': 'PraVayu-X/1.0' } }
            );

            if (response.ok) {
                const data: any = await response.json();

                if (data.results && data.results.length > 0) {
                    const measurements = data.results[0].measurements;
                    if (measurements && measurements.length > 0) {
                        const pm25 = measurements.find((m: any) => m.parameter === 'pm25');
                        if (pm25) {
                            aqiValues.push(pm25.value);
                            continue;
                        }
                    }
                }
            }
        } catch (error) {
            console.error('AQI sampling error:', error);
        }

        // Fallback: use moderate AQI
        aqiValues.push(75);
    }

    return aqiValues;
}

/**
 * Calculate exposure score from AQI values
 */
function calculateExposureScore(aqiValues: number[]): number {
    if (aqiValues.length === 0) return 50;
    const sum = aqiValues.reduce((acc, val) => acc + val, 0);
    return Math.round(sum / aqiValues.length);
}

/**
 * Classify route type based on exposure score
 */
function classifyRouteType(exposureScore: number): 'safe' | 'moderate' | 'dangerous' {
    if (exposureScore <= 50) return 'safe';
    if (exposureScore <= 100) return 'moderate';
    return 'dangerous';
}

/**
 * Calculate route with AQI exposure
 */
export async function calculateRoute(
    start: string,
    end: string
): Promise<RouteResponse[]> {
    // Geocode start and end
    const startCoords = await geocodeAddress(start);
    const endCoords = await geocodeAddress(end);

    if (!startCoords || !endCoords) {
        throw new Error('Could not geocode start or end location');
    }

    // Get route from ORS
    const routeData = await getORSRoute(startCoords, endCoords);

    if (!routeData.features || routeData.features.length === 0) {
        throw new Error('No route found');
    }

    // Process all returned routes
    const processedRoutes: RouteResponse[] = [];

    for (const feature of routeData.features) {
        const coordinates: [number, number][] = feature.geometry.coordinates;
        const distance = feature.properties.summary.distance; // meters
        const duration = feature.properties.summary.duration; // seconds

        // Sample AQI along route
        const aqiValues = await sampleAQIAlongRoute(coordinates);
        const exposureScore = calculateExposureScore(aqiValues);
        const routeType = classifyRouteType(exposureScore);

        processedRoutes.push({
            type: routeType,
            coordinates,
            distance,
            duration,
            exposureScore
        });
    }

    // Sort routes by exposure score (safest first)
    processedRoutes.sort((a, b) => a.exposureScore - b.exposureScore);

    // Ensure we have at least one route of each type if possible, or just return sorted
    // For now, just returning sorted is good enough as it prioritizes safety
    return processedRoutes;
}
