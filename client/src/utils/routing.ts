/**
 * Routing utilities
 * Polyline decoding and route processing
 */

/**
 * Decode polyline string to coordinates
 * Based on Google's polyline encoding algorithm
 */
export function decodePolyline(encoded: string): [number, number][] {
    const coordinates: [number, number][] = [];
    let index = 0;
    let lat = 0;
    let lng = 0;

    while (index < encoded.length) {
        let shift = 0;
        let result = 0;
        let byte: number;

        // Decode latitude
        do {
            byte = encoded.charCodeAt(index++) - 63;
            result |= (byte & 0x1f) << shift;
            shift += 5;
        } while (byte >= 0x20);

        const deltaLat = result & 1 ? ~(result >> 1) : result >> 1;
        lat += deltaLat;

        shift = 0;
        result = 0;

        // Decode longitude
        do {
            byte = encoded.charCodeAt(index++) - 63;
            result |= (byte & 0x1f) << shift;
            shift += 5;
        } while (byte >= 0x20);

        const deltaLng = result & 1 ? ~(result >> 1) : result >> 1;
        lng += deltaLng;

        coordinates.push([lng / 1e5, lat / 1e5]);
    }

    return coordinates;
}

/**
 * Sample points along a route at regular intervals
 * @param coordinates Route coordinates
 * @param intervalMeters Sampling interval in meters
 * @returns Sampled coordinates
 */
export function sampleRoutePoints(
    coordinates: [number, number][],
    intervalMeters: number = 100
): [number, number][] {
    if (coordinates.length < 2) return coordinates;

    const sampledPoints: [number, number][] = [coordinates[0]];
    let accumulatedDistance = 0;

    for (let i = 1; i < coordinates.length; i++) {
        const [lon1, lat1] = coordinates[i - 1];
        const [lon2, lat2] = coordinates[i];
        const segmentDistance = haversineDistance(lat1, lon1, lat2, lon2);

        accumulatedDistance += segmentDistance;

        if (accumulatedDistance >= intervalMeters) {
            sampledPoints.push(coordinates[i]);
            accumulatedDistance = 0;
        }
    }

    // Always include the last point
    if (sampledPoints[sampledPoints.length - 1] !== coordinates[coordinates.length - 1]) {
        sampledPoints.push(coordinates[coordinates.length - 1]);
    }

    return sampledPoints;
}

/**
 * Calculate distance between two coordinates using Haversine formula
 * @returns Distance in meters
 */
export function haversineDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
): number {
    const R = 6371000; // Earth's radius in meters
    const dLat = toRadians(lat2 - lat1);
    const dLon = toRadians(lon2 - lon1);

    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRadians(lat1)) *
        Math.cos(toRadians(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

/**
 * Convert degrees to radians
 */
function toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
}

/**
 * Format distance for display
 */
export function formatDistance(meters: number): string {
    if (meters < 1000) {
        return `${Math.round(meters)} m`;
    }
    return `${(meters / 1000).toFixed(1)} km`;
}

/**
 * Format duration for display
 */
export function formatDuration(seconds: number): string {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    if (hours > 0) {
        return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
}

/**
 * Interpolate AQI values along route
 */
export function interpolateAQI(
    coordinates: [number, number][],
    aqiReadings: { lat: number; lon: number; aqi: number }[]
): number[] {
    return coordinates.map(([lon, lat]) => {
        // Find nearest AQI reading
        let minDistance = Infinity;
        let nearestAQI = 50; // Default moderate AQI

        for (const reading of aqiReadings) {
            const distance = haversineDistance(lat, lon, reading.lat, reading.lon);
            if (distance < minDistance) {
                minDistance = distance;
                nearestAQI = reading.aqi;
            }
        }

        return nearestAQI;
    });
}
