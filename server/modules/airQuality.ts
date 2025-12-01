// Recreated airQuality module to support existing features (Hotspots, Downscaling, etc.)
// Forecasting logic has been moved to server/services/forecast/

export function generateRealtimeStations(...args: any[]) {
    // Mock data for Realtime Map
    return Array.from({ length: 10 }, (_, i) => ({
        id: `st_${i}`,
        name: `Station ${i + 1}`,
        lat: 12.97 + (Math.random() - 0.5) * 0.1,
        lon: 77.59 + (Math.random() - 0.5) * 0.1,
        aqi: Math.floor(Math.random() * 300),
        pm25: Math.floor(Math.random() * 150),
        pm10: Math.floor(Math.random() * 200),
        no2: Math.floor(Math.random() * 50),
        lastUpdated: new Date().toISOString()
    }));
}

export function getStationDetails(id: string) {
    return {
        id,
        name: `Station ${id}`,
        aqi: 150,
        pollutants: { pm25: 80, pm10: 120, no2: 40 },
        history: []
    };
}

export function detectHotspots(...args: any[]) {
    return Array.from({ length: 5 }, (_, i) => ({
        id: `hotspot_${i}`,
        lat: 12.97 + (Math.random() - 0.5) * 0.1,
        lon: 77.59 + (Math.random() - 0.5) * 0.1,
        intensity: Math.random(),
        radius: 500 + Math.random() * 1000
    }));
}

export function generateDownscalingSample(...args: any[]) {
    return {
        resolution: "100m",
        timestamp: new Date().toISOString(),
        data: []
    };
}

export function analyzeSourceInfluence(...args: any[]) {
    return {
        sources: [
            { name: "Traffic", contribution: 45 },
            { name: "Industry", contribution: 25 },
            { name: "Dust", contribution: 20 },
            { name: "Other", contribution: 10 }
        ]
    };
}

export function generateExplainability(...args: any[]) {
    return {
        factors: [
            { name: "Wind Speed", impact: "High", description: "Low wind speed trapping pollutants" },
            { name: "Temperature", impact: "Medium", description: "Inversion layer likely" }
        ]
    };
}

// Deprecated: Forecasting is now handled by server/services/forecast
export function runForecastingSimulation(...args: any[]) {
    // Return dummy data to prevent crash if called
    return [];
}
