import { fetchHistoricalAQI } from "./server/services/forecast/openaq";
import { fetchWeatherForecast } from "./server/services/forecast/openmeteo";

async function test() {
    const lat = 28.6139;
    const lon = 77.2090; // Delhi

    console.log("Testing Open-Meteo AQI (replacing OpenAQ)...");
    const aqi = await fetchHistoricalAQI(lat, lon);
    console.log("AQI result length:", aqi.length);
    if (aqi.length > 0) console.log("Last AQI:", aqi[aqi.length - 1]);

    console.log("Testing Open-Meteo Weather...");
    const weather = await fetchWeatherForecast(lat, lon);
    console.log("Weather result:", weather ? "Success" : "Failed");
}

test().catch(console.error);
