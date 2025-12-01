import { z } from "zod";

const OPENAQ_API_KEY = process.env.OPENAQ_API_KEY;
const BASE_URL = "https://api.openaq.org/v2/";

// Helper to compute AQI from PM2.5 (EPA standard)
function computeAQIPM25(pm25: number): number {
    const breakpoints = [
        { cLow: 0.0, cHigh: 12.0, iLow: 0, iHigh: 50 },
        { cLow: 12.1, cHigh: 35.4, iLow: 51, iHigh: 100 },
        { cLow: 35.5, cHigh: 55.4, iLow: 101, iHigh: 150 },
        { cLow: 55.5, cHigh: 150.4, iLow: 151, iHigh: 200 },
        { cLow: 150.5, cHigh: 250.4, iLow: 201, iHigh: 300 },
        { cLow: 250.5, cHigh: 500.4, iLow: 301, iHigh: 500 },
    ];

    if (pm25 < 0) return 0;
    if (pm25 > breakpoints[breakpoints.length - 1].cHigh) return 500;

    for (const bp of breakpoints) {
        if (pm25 >= bp.cLow && pm25 <= bp.cHigh) {
            return Math.round(
                ((bp.iHigh - bp.iLow) / (bp.cHigh - bp.cLow)) * (pm25 - bp.cLow) + bp.iLow
            );
        }
    }
    return 0;
}

// Helper to compute AQI from PM10 (EPA standard)
function computeAQIPM10(pm10: number): number {
    const breakpoints = [
        { cLow: 0, cHigh: 54, iLow: 0, iHigh: 50 },
        { cLow: 55, cHigh: 154, iLow: 51, iHigh: 100 },
        { cLow: 155, cHigh: 254, iLow: 101, iHigh: 150 },
        { cLow: 255, cHigh: 354, iLow: 151, iHigh: 200 },
        { cLow: 355, cHigh: 424, iLow: 201, iHigh: 300 },
        { cLow: 425, cHigh: 604, iLow: 301, iHigh: 500 },
    ];

    if (pm10 < 0) return 0;
    if (pm10 > breakpoints[breakpoints.length - 1].cHigh) return 500;

    for (const bp of breakpoints) {
        if (pm10 >= bp.cLow && pm10 <= bp.cHigh) {
            return Math.round(
                ((bp.iHigh - bp.iLow) / (bp.cHigh - bp.cLow)) * (pm10 - bp.cLow) + bp.iLow
            );
        }
    }
    return 0;
}

export interface AQIData {
    city: string;
    aqi: number;
    dominant_pollutant: string;
    pollutants: Record<string, number>;
    timestamp: string;
    source: string;
}

export async function fetchAQIData(city: string): Promise<AQIData | null> {
    try {
        const params = new URLSearchParams({
            city: city,
            limit: "100",
            parameter: "pm25", // OpenAQ allows multiple, but let's start with key ones or fetch all
            // parameter: ["pm25", "pm10", "no2", "o3", "co"], // URLSearchParams handles arrays differently, better to append
        });
        // Append multiple parameters manually if needed, or just fetch latest which usually returns available
        const url = `${BASE_URL}latest?city=${encodeURIComponent(city)}&limit=100&parameter=pm25&parameter=pm10&parameter=no2&parameter=o3&parameter=co`;

        const headers: HeadersInit = {};
        if (OPENAQ_API_KEY) {
            headers["X-API-Key"] = OPENAQ_API_KEY;
        }

        const response = await fetch(url, { headers });

        if (!response.ok) {
            console.error(`OpenAQ API error: ${response.status} ${response.statusText}`);
            return null;
        }

        const data = await response.json();
        if (!data.results || data.results.length === 0) {
            return null;
        }

        const pollutants: Record<string, number[]> = {
            pm25: [],
            pm10: [],
            no2: [],
            o3: [],
            co: [],
        };
        const timestamps: string[] = [];

        for (const result of data.results) {
            for (const meas of result.measurements) {
                const p = meas.parameter.toLowerCase();
                const v = meas.value;
                const ts = meas.lastUpdated;

                if (pollutants[p] && v !== null && v !== undefined) {
                    pollutants[p].push(v);
                    timestamps.push(ts);
                }
            }
        }

        const avg: Record<string, number> = {};
        for (const p in pollutants) {
            if (pollutants[p].length > 0) {
                const sum = pollutants[p].reduce((a, b) => a + b, 0);
                avg[p] = sum / pollutants[p].length;
            }
        }

        let aqi = 0;
        let dominant = "unknown";

        if (avg.pm25 !== undefined) {
            aqi = computeAQIPM25(avg.pm25);
            dominant = "pm25";
        } else if (avg.pm10 !== undefined) {
            aqi = computeAQIPM10(avg.pm10);
            dominant = "pm10";
        }

        // Simple dominant logic: max AQI (if we computed others)
        // For now, prioritize PM2.5 then PM10

        const latestTime = timestamps.length > 0
            ? timestamps.sort().pop()!
            : new Date().toISOString();

        return {
            city: city,
            aqi: aqi,
            dominant_pollutant: dominant,
            pollutants: avg,
            timestamp: latestTime,
            source: "OpenAQ",
        };

    } catch (error) {
        console.error("Failed to fetch AQI data:", error);
        return null;
    }
}
