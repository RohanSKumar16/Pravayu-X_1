import { Router } from "express";
import { generateForecast } from "../services/forecast/combine";
import { fetchCurrentAQI } from "../services/forecast/openaq";
import { fetchWeatherForecast } from "../services/forecast/openmeteo";
// import fetch from "node-fetch"; // Using global fetch

const router = Router();

// Cache implementation
const cache = new Map<string, { timestamp: number; data: any }>();
const CACHE_TTL = 10 * 60 * 1000; // 10 minutes

// Helper to get/set cache
function getCached(key: string) {
    const entry = cache.get(key);
    if (!entry) return null;
    if (Date.now() - entry.timestamp > CACHE_TTL) {
        cache.delete(key);
        return null;
    }
    return entry.data;
}

// GET /api/forecast/search-city
router.get("/search-city", async (req, res) => {
    const query = req.query.q as string;
    if (!query) return res.status(400).json({ error: "Query required" });

    try {
        const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=5`;
        const response = await fetch(url, { headers: { "User-Agent": "PraVayu-X" } });
        const data = await response.json();

        res.json(data.map((item: any) => ({
            name: item.display_name,
            lat: parseFloat(item.lat),
            lon: parseFloat(item.lon)
        })));
    } catch (error) {
        res.status(500).json({ error: "Search failed" });
    }
});

// GET /api/forecast/aqi
router.get("/aqi", async (req, res) => {
    const { lat, lon } = req.query;
    if (!lat || !lon) return res.status(400).json({ error: "Coordinates required" });

    try {
        const data = await fetchCurrentAQI(parseFloat(lat as string), parseFloat(lon as string));
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: "AQI fetch failed" });
    }
});

// GET /api/forecast/weather
router.get("/weather", async (req, res) => {
    const { lat, lon } = req.query;
    if (!lat || !lon) return res.status(400).json({ error: "Coordinates required" });

    try {
        const data = await fetchWeatherForecast(parseFloat(lat as string), parseFloat(lon as string));
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: "Weather fetch failed" });
    }
});

// POST /api/forecast/run
router.post("/run", async (req, res) => {
    const { city, lat, lon } = req.body;
    if (!city || !lat || !lon) return res.status(400).json({ error: "City and coordinates required" });

    // Check cache
    const cacheKey = `forecast_${city}_${lat}_${lon}`;
    const cached = getCached(cacheKey);
    if (cached) return res.json(cached);

    try {
        const result = await generateForecast(city, lat, lon);

        // Cache result
        cache.set(cacheKey, { timestamp: Date.now(), data: result });

        res.json(result);
    } catch (error) {
        console.error("Forecast generation error:", error);
        res.status(500).json({ error: "Failed to generate forecast" });
    }
});

export default router;
