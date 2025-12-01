/**
 * Geocoding utilities using Nominatim
 */

export interface GeocodingResult {
    name: string;
    displayName: string;
    lat: number;
    lon: number;
    bbox?: [number, number, number, number]; // [west, south, east, north]
    type?: string;
    country?: string;
    state?: string;
}

/**
 * Search for locations using Nominatim
 */
export async function searchLocations(
    query: string,
    limit: number = 5
): Promise<GeocodingResult[]> {
    if (!query || query.length < 2) {
        return [];
    }

    try {
        const url = `https://nominatim.openstreetmap.org/search?` +
            `format=json&q=${encodeURIComponent(query)}&limit=${limit}&addressdetails=1`;

        const response = await fetch(url, {
            headers: {
                'User-Agent': 'PraVayu-X/1.0'
            }
        });

        if (!response.ok) {
            throw new Error(`Nominatim API error: ${response.status}`);
        }

        const data = await response.json();

        return data.map((item: any) => ({
            name: item.name || item.display_name.split(',')[0],
            displayName: item.display_name,
            lat: parseFloat(item.lat),
            lon: parseFloat(item.lon),
            bbox: item.boundingbox ? [
                parseFloat(item.boundingbox[2]), // west
                parseFloat(item.boundingbox[0]), // south
                parseFloat(item.boundingbox[3]), // east
                parseFloat(item.boundingbox[1])  // north
            ] : undefined,
            type: item.type,
            country: item.address?.country,
            state: item.address?.state
        }));
    } catch (error) {
        console.error('Geocoding error:', error);
        return [];
    }
}

/**
 * Reverse geocode coordinates to location name
 */
export async function reverseGeocode(
    lat: number,
    lon: number
): Promise<GeocodingResult | null> {
    try {
        const url = `https://nominatim.openstreetmap.org/reverse?` +
            `format=json&lat=${lat}&lon=${lon}&addressdetails=1`;

        const response = await fetch(url, {
            headers: {
                'User-Agent': 'PraVayu-X/1.0'
            }
        });

        if (!response.ok) {
            throw new Error(`Nominatim API error: ${response.status}`);
        }

        const item = await response.json();

        return {
            name: item.name || item.display_name.split(',')[0],
            displayName: item.display_name,
            lat: parseFloat(item.lat),
            lon: parseFloat(item.lon),
            type: item.type,
            country: item.address?.country,
            state: item.address?.state
        };
    } catch (error) {
        console.error('Reverse geocoding error:', error);
        return null;
    }
}

/**
 * Get bounding box for a location
 */
export function getBoundingBox(
    lat: number,
    lon: number,
    radiusKm: number = 10
): [number, number, number, number] {
    // Approximate degrees per km
    const latDegPerKm = 1 / 111;
    const lonDegPerKm = 1 / (111 * Math.cos(lat * Math.PI / 180));

    const latOffset = radiusKm * latDegPerKm;
    const lonOffset = radiusKm * lonDegPerKm;

    return [
        lon - lonOffset, // west
        lat - latOffset, // south
        lon + lonOffset, // east
        lat + latOffset  // north
    ];
}
