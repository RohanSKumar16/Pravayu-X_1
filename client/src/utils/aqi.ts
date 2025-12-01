/**
 * AQI Utility Functions
 * Categorization, color mapping, and exposure scoring
 */

export interface AQICategory {
    label: string;
    color: string;
    textColor: string;
    range: string;
    healthMessage: string;
}

export const AQI_CATEGORIES: AQICategory[] = [
    {
        label: "Good",
        color: "#2ECC71",
        textColor: "#FFFFFF",
        range: "0-50",
        healthMessage: "Air quality is satisfactory, and air pollution poses little or no risk."
    },
    {
        label: "Moderate",
        color: "#F1C40F",
        textColor: "#000000",
        range: "51-100",
        healthMessage: "Air quality is acceptable. However, there may be a risk for some people, particularly those who are unusually sensitive to air pollution."
    },
    {
        label: "Unhealthy for Sensitive Groups",
        color: "#E67E22",
        textColor: "#FFFFFF",
        range: "101-150",
        healthMessage: "Members of sensitive groups may experience health effects. The general public is less likely to be affected."
    },
    {
        label: "Unhealthy",
        color: "#E74C3C",
        textColor: "#FFFFFF",
        range: "151-200",
        healthMessage: "Some members of the general public may experience health effects; members of sensitive groups may experience more serious health effects."
    },
    {
        label: "Very Unhealthy",
        color: "#8E44AD",
        textColor: "#FFFFFF",
        range: "201-300",
        healthMessage: "Health alert: The risk of health effects is increased for everyone."
    },
    {
        label: "Hazardous",
        color: "#6E2C00",
        textColor: "#FFFFFF",
        range: "301+",
        healthMessage: "Health warning of emergency conditions: everyone is more likely to be affected."
    }
];

/**
 * Get AQI category from AQI value
 */
export function getAQICategory(aqi: number): AQICategory {
    if (aqi <= 50) return AQI_CATEGORIES[0];
    if (aqi <= 100) return AQI_CATEGORIES[1];
    if (aqi <= 150) return AQI_CATEGORIES[2];
    if (aqi <= 200) return AQI_CATEGORIES[3];
    if (aqi <= 300) return AQI_CATEGORIES[4];
    return AQI_CATEGORIES[5];
}

/**
 * Get color for AQI value
 */
export function getAQIColor(aqi: number): string {
    return getAQICategory(aqi).color;
}

/**
 * Get exposure level from average AQI
 */
export interface ExposureLevel {
    level: "LOW" | "MODERATE" | "HIGH" | "VERY HIGH";
    color: string;
    label: string;
}

export function getExposureLevel(avgAQI: number): ExposureLevel {
    if (avgAQI <= 50) {
        return { level: "LOW", color: "#2ECC71", label: "Safe" };
    } else if (avgAQI <= 100) {
        return { level: "MODERATE", color: "#F1C40F", label: "Moderate" };
    } else if (avgAQI <= 200) {
        return { level: "HIGH", color: "#E67E22", label: "Unhealthy" };
    } else {
        return { level: "VERY HIGH", color: "#E74C3C", label: "Dangerous" };
    }
}

/**
 * Calculate route exposure score
 * @param aqiValues Array of AQI values along the route
 * @returns Average AQI exposure
 */
export function calculateRouteExposure(aqiValues: number[]): number {
    if (aqiValues.length === 0) return 0;
    const sum = aqiValues.reduce((acc, val) => acc + val, 0);
    return Math.round(sum / aqiValues.length);
}

/**
 * Format AQI value for display
 */
export function formatAQI(aqi: number): string {
    return Math.round(aqi).toString();
}

/**
 * Get pollutant name
 */
export function getPollutantName(code: string): string {
    const names: Record<string, string> = {
        pm25: "PM2.5",
        pm10: "PM10",
        no2: "NO₂",
        o3: "O₃",
        co: "CO",
        so2: "SO₂"
    };
    return names[code.toLowerCase()] || code.toUpperCase();
}
