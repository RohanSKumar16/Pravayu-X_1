import { useQuery, useMutation } from "@tanstack/react-query";

export interface City {
    name: string;
    lat: number;
    lon: number;
}

export interface ForecastData {
    city: string;
    forecast: Array<{
        time: string;
        aqi: number;
        category: string;
    }>;
    stats: {
        min: number;
        max: number;
        avg: number;
        dominantPollutant: string;
        trend: "Improving" | "Stable" | "Worsening";
    };
}

export const searchCities = async (query: string): Promise<City[]> => {
    if (!query || query.length < 3) return [];
    const res = await fetch(`/api/forecast/search-city?q=${encodeURIComponent(query)}`);
    if (!res.ok) throw new Error("Search failed");
    return res.json();
};

export const runForecast = async (city: City): Promise<ForecastData> => {
    const res = await fetch("/api/forecast/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ city: city.name, lat: city.lat, lon: city.lon }),
    });
    if (!res.ok) throw new Error("Forecast generation failed");
    return res.json();
};
