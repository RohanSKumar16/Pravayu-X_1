import { fetchHistoricalAQI, fetchCurrentAQI } from "./openaq";
import { fetchWeatherForecast } from "./openmeteo";
import { forecastModel, type ModelInput } from "./model";

export interface ForecastPoint {
    time: string;
    aqi: number;
    category: string;
    confidence: number;
    factors: {
        meteorological: number;
        temporal: number;
        persistence: number;
    };
}

export interface ForecastResult {
    city: string;
    forecast: ForecastPoint[];
    statistics: {
        min: number;
        max: number;
        avg: number;
        dominantPollutant: string;
        trend: "Improving" | "Stable" | "Worsening";
    };
    confidence: number; // Overall model confidence
}

function getAQICategory(aqi: number): string {
    if (aqi <= 50) return "Good";
    if (aqi <= 100) return "Satisfactory";
    if (aqi <= 200) return "Moderate";
    if (aqi <= 300) return "Poor";
    if (aqi <= 400) return "Very Poor";
    return "Severe";
}

export async function generateForecast(city: string, lat: number, lon: number): Promise<ForecastResult> {
    // 1. Fetch Data
    // We need enough history for lag features (at least 48h)
    // And enough weather forecast for our max horizon (48h)
    const [aqiHistory, weatherForecast] = await Promise.all([
        fetchHistoricalAQI(lat, lon, 2), // Last 2 days
        fetchWeatherForecast(lat, lon)
    ]);

    if (!aqiHistory.length || !weatherForecast) {
        throw new Error("Insufficient data for forecast");
    }

    // 2. Prepare Initial State
    const forecast: ForecastPoint[] = [];
    const currentAQI = aqiHistory[aqiHistory.length - 1];

    // Initialize lags with fallback to 50 (Good) if missing
    let lastAQI = currentAQI.pm25 || currentAQI.pm10 || 50;
    let lagAQI = aqiHistory.length > 1 ? (aqiHistory[aqiHistory.length - 2].pm25 || 50) : lastAQI;

    // 3. Generate 48-hour Forecast
    const now = new Date();
    const startHour = now.getHours();
    const MAX_HORIZON = 48;

    for (let i = 0; i < MAX_HORIZON; i++) {
        const targetTime = new Date(now);
        targetTime.setHours(startHour + i + 1, 0, 0, 0);

        // Find matching weather data
        // Open-Meteo returns hourly arrays starting from current hour (approx)
        // We use index i directly, assuming 0-index is "now"
        // In production, we should match timestamps strictly
        const weatherIndex = i;

        // Construct features for the model
        const features: ModelInput = {
            pm25_lag1: lastAQI,
            pm25_lag2: lagAQI,
            temperature: weatherForecast.temperature_2m[weatherIndex] || 25,
            humidity: weatherForecast.relative_humidity_2m[weatherIndex] || 50,
            wind_speed: weatherForecast.wind_speed_10m[weatherIndex] || 5,
            wind_direction: weatherForecast.wind_direction_10m[weatherIndex] || 0,
            pressure: weatherForecast.surface_pressure[weatherIndex] || 1013,
            hour_of_day: targetTime.getHours(),
            day_of_week: targetTime.getDay(),
            horizon_hours: i + 1
        };

        // Run prediction
        const prediction = forecastModel.predict(features);

        forecast.push({
            time: targetTime.toISOString(),
            aqi: prediction.aqi,
            category: getAQICategory(prediction.aqi),
            confidence: prediction.confidence,
            factors: prediction.factors
        });

        // Update lags for auto-regressive next step
        // We use the predicted value as the new "lastAQI" for the next step
        lagAQI = lastAQI;
        lastAQI = prediction.aqi;
    }

    // 4. Compute Statistics
    const aqiValues = forecast.map(f => f.aqi);
    const min = Math.min(...aqiValues);
    const max = Math.max(...aqiValues);
    const avg = Math.round(aqiValues.reduce((a, b) => a + b, 0) / aqiValues.length);

    // Determine trend (comparing first 12h vs last 12h of 24h window)
    const firstHalf = aqiValues.slice(0, 12);
    const secondHalf = aqiValues.slice(12, 24);
    const avgFirst = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
    const avgSecond = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;

    let trend: "Improving" | "Stable" | "Worsening" = "Stable";
    if (avgSecond < avgFirst - 10) trend = "Improving";
    if (avgSecond > avgFirst + 10) trend = "Worsening";

    // Determine dominant pollutant (from history)
    const recent = aqiHistory[aqiHistory.length - 1];
    let dominant = "PM2.5";
    let maxVal = 0;
    if ((recent.pm25 || 0) > maxVal) { maxVal = recent.pm25!; dominant = "PM2.5"; }
    if ((recent.pm10 || 0) > maxVal) { maxVal = recent.pm10!; dominant = "PM10"; }
    if ((recent.no2 || 0) > maxVal) { maxVal = recent.no2!; dominant = "NO2"; }

    // Calculate overall confidence (avg of first 24h)
    const avgConfidence = forecast.slice(0, 24).reduce((acc, p) => acc + p.confidence, 0) / 24;

    return {
        city,
        forecast,
        statistics: {
            min,
            max,
            avg,
            dominantPollutant: dominant,
            trend
        },
        confidence: parseFloat(avgConfidence.toFixed(2))
    };
}
