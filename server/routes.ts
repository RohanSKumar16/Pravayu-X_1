import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import {
  insertReportSchema,
  chatRequestSchema,
  simulationRequestSchema,
  forecastingRequestSchema,
  hotspotRequestSchema,
  sourceInfluenceRequestSchema,
  explainabilityRequestSchema,
} from "@shared/schema";
import { z } from "zod";
import {
  analyzeSourceInfluence,
  detectHotspots,
  generateDownscalingSample,
  generateExplainability,
  generateRealtimeStations,
  getStationDetails,
  runForecastingSimulation,
} from "./modules/airQuality";
import { fetchAQIData } from "./modules/openaq";
import { GoogleGenerativeAI } from "@google/generative-ai";

const geminiApiKey = process.env.GEMINI_API_KEY;
const geminiModelId = process.env.GEMINI_MODEL_ID || "gemini-1.5-flash";
const geminiClient = geminiApiKey ? new GoogleGenerativeAI(geminiApiKey) : null;

const FALLBACK_RESPONSES: Record<string, string> = {
  aqi: "The Air Quality Index (AQI) ranges from 0 (good) to 500 (hazardous). Values above 150 are considered unhealthy, while levels above 300 are hazardous.",
  pm25: "PM2.5 are fine particles with diameters less than 2.5 micrometers. They penetrate deep into the lungs and are linked to respiratory and cardiovascular issues.",
  forecast: "PraVayu-X forecasting uses machine learning to predict AQI for 6h, 12h, 24h, and 48h horizons based on historical trends and meteorological indicators.",
  downscaling: "Downscaling converts coarse satellite data (MODIS AOD, Sentinel-5P) into high-resolution AQI estimates to highlight local pollution hotspots.",
  health: "On high pollution days, limit outdoor activity, use N95 masks outdoors, and keep indoor air clean with filtration when possible.",
  default: "I'm PraVayu-X AI Assistant. Ask me about AQI levels, pollutant health impacts, forecasting, or how our modules work.",
  gemini: "I'm currently unable to connect to my AI brain. Please check your internet connection or try again later.",
};

const CHAT_SUGGESTIONS = [
  "How is AQI calculated?",
  "Tell me about PM2.5 health risks",
  "How does the downscaling module work?",
  "What policies reduce urban pollution?",
  "How can I prepare for hazardous AQI?",
];



async function callGeminiAPI(message: string, context?: string): Promise<string | undefined> {
  if (!geminiClient) return undefined;

  try {
    const model = geminiClient.getGenerativeModel({ model: geminiModelId });

    let prompt = `
      You are PraVayu-X AI Assistant, an expert environmental scientist specializing in air quality, atmospheric science, and pollution analysis.
      
      Your goal is to provide accurate, data-driven explanations about AQI (Air Quality Index), pollutants (PM2.5, PM10, NO2, O3, CO, SO2), 
      their sources, health impacts, and mitigation strategies.
      
      Guidelines:
      1. Be concise: Keep responses under 3 paragraphs unless asked for details.
      2. Contextualize: Mention Indian standards (CPCB) where relevant.
      3. Tone: Professional, helpful, and scientific but accessible.
      4. Formatting: Use Markdown for lists, bold text for emphasis, and clear structure.
      5. Data Usage: If context data is provided, USE IT explicitly in your answer.
    `;

    if (context) {
      prompt += `\n\nContext Data:\n${context}`;
    }

    prompt += `\n\nUser Question: ${message}`;

    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (error) {
    console.error("Gemini API error:", error);
    return undefined;
  }
}

function detectLanguage(text: string): string {
  const hindiPattern = /[\u0900-\u097F]/;
  if (hindiPattern.test(text)) {
    return "hi";
  }
  return "en";
}

async function translateText(text: string, _targetLang: string): Promise<string> {
  // Placeholder for future translation integration
  return text;
}

function getFallbackResponse(message: string): string {
  const normalized = message.toLowerCase();
  for (const key of Object.keys(FALLBACK_RESPONSES)) {
    if (normalized.includes(key) && key !== "default") {
      return FALLBACK_RESPONSES[key];
    }
  }
  return FALLBACK_RESPONSES.default;
}

async function handleChatResponse(message: string, context: any[] = []) {
  const demoMode = process.env.DEMO_MODE === "true";
  if (demoMode) {
    return {
      response: getFallbackResponse(message),
      poweredBy: "Demo Mode",
    };
  }

  // Check for location-based queries
  let contextData = "";
  const locationMatch = message.match(/in\s+([a-zA-Z\s]+)/i);
  if (locationMatch && locationMatch[1]) {
    const city = locationMatch[1].trim();
    console.log(`Detected city query: ${city}`);
    const aqiData = await fetchAQIData(city);
    if (aqiData) {
      contextData = `Real-time AQI data for ${city} (Source: OpenAQ):\n` +
        `AQI: ${aqiData.aqi}\n` +
        `Dominant Pollutant: ${aqiData.dominant_pollutant}\n` +
        `Pollutants: ${JSON.stringify(aqiData.pollutants)}\n` +
        `Timestamp: ${aqiData.timestamp}`;
    } else {
      contextData = `Attempted to fetch data for ${city} but found no recent records in OpenAQ.`;
    }
  }

  const geminiResponse = await callGeminiAPI(message, contextData);
  if (geminiResponse) {
    return {
      response: geminiResponse,
      poweredBy: "Google Gemini",
    };
  }

  return {
    response: FALLBACK_RESPONSES.gemini,
    poweredBy: "Fallback",
  };
}

export async function registerRoutes(app: Express): Promise<Server> {

  // Downscaling sample endpoints
  app.post("/api/downscaling/process", (_req, res) => {
    res.status(400).json({
      success: false,
      message: "File upload processing is disabled in this environment. Use /api/downscaling/sample instead.",
    });
  });

  app.get("/api/downscaling/sample", (_req, res) => {
    try {
      const sample = generateDownscalingSample();
      res.json(sample);
    } catch (error) {
      res.status(500).json({ error: "Failed to generate sample data" });
    }
  });

  // Forecasting endpoints
  app.post("/api/forecasting/predict", (req, res) => {
    try {
      const payload = forecastingRequestSchema.parse({
        horizons: req.body?.horizons,
      });
      const uniqueHorizons = Array.from(new Set(payload.horizons)).sort((a, b) => a - b);
      const result = runForecastingSimulation(uniqueHorizons);
      res.json(result);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to run forecast" });
    }
  });

  app.get("/api/forecasting/sample", (_req, res) => {
    try {
      const result = runForecastingSimulation([6, 12, 24, 48]);
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch sample forecast" });
    }
  });

  // Mount new forecast router
  const { default: forecastRouter } = await import("./routes/forecast");
  app.use("/api/forecast", forecastRouter);



  // GET /api/zones - Get all AQI zones
  app.get("/api/zones", async (_req, res) => {
    try {
      const zones = await storage.getAllZones();
      res.json(zones);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch zones" });
    }
  });

  // GET /api/zones/:id - Get specific zone
  app.get("/api/zones/:id", async (req, res) => {
    try {
      const zone = await storage.getZone(req.params.id);
      if (!zone) {
        return res.status(404).json({ error: "Zone not found" });
      }
      res.json(zone);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch zone" });
    }
  });

  // Real-time AQI endpoints
  app.get("/api/realtime/stations", (_req, res) => {
    try {
      const data = generateRealtimeStations();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch stations" });
    }
  });

  app.get("/api/realtime/aqi/:stationId", (req, res) => {
    try {
      const stationId = parseInt(req.params.stationId, 10);
      const details = getStationDetails(stationId);
      if (!details) {
        return res.status(404).json({ error: "Station not found" });
      }
      res.json(details);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch station data" });
    }
  });

  // Hotspot detection
  app.post("/api/hotspots/detect", (req, res) => {
    try {
      const payload = hotspotRequestSchema.parse(req.body || {});
      const result = detectHotspots(payload);
      res.json(result);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to detect hotspots" });
    }
  });

  app.get("/api/hotspots/sample", (_req, res) => {
    try {
      const result = detectHotspots({ threshold: 150, region: "Delhi" });
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch hotspots" });
    }
  });

  // Source influence
  app.post("/api/source-influence/analyze", (req, res) => {
    try {
      const payload = sourceInfluenceRequestSchema.parse(req.body || {});
      const result = analyzeSourceInfluence(payload.location, payload.radius_km);
      res.json(result);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to analyze source influence" });
    }
  });

  app.get("/api/source-influence/sample", (_req, res) => {
    try {
      const result = analyzeSourceInfluence("Delhi", 50);
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch sample analysis" });
    }
  });

  // Explainability
  app.post("/api/explainability/shap", (req, res) => {
    try {
      const payload = explainabilityRequestSchema.parse(req.body || {});
      const result = generateExplainability(payload.model_type, payload.num_features);
      res.json(result);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to generate explanation" });
    }
  });

  app.get("/api/explainability/sample", (_req, res) => {
    try {
      const result = generateExplainability("forecasting", 10);
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch sample explanation" });
    }
  });

  // GET /api/forecast - Get AQI forecast
  app.get("/api/forecast", async (req, res) => {
    try {
      const zoneId = req.query.zone_id as string;
      const hours = parseInt(req.query.hours as string) || 24;

      if (!zoneId) {
        return res.status(400).json({ error: "zone_id is required" });
      }

      const forecast = await storage.getForecast(zoneId, hours);
      res.json(forecast);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch forecast" });
    }
  });

  // GET /api/source_attribution - Get pollution sources
  app.get("/api/source_attribution", async (req, res) => {
    try {
      const zoneId = req.query.zone_id as string;

      if (!zoneId) {
        return res.status(400).json({ error: "zone_id is required" });
      }

      const sources = await storage.getPollutionSources(zoneId);
      res.json(sources);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch pollution sources" });
    }
  });

  // POST /api/simulate - Simulate policy impact
  app.post("/api/simulate", async (req, res) => {
    try {
      const validation = simulationRequestSchema.safeParse(req.body);

      if (!validation.success) {
        return res.status(400).json({ error: validation.error.errors });
      }

      const { zoneId, policies, baseAQI } = validation.data;

      // Policy impact mapping
      const policyImpacts: Record<string, number> = {
        "odd-even": -25,
        "construction-ban": -18,
        "public-transport": -12,
        "industrial-limit": -20,
      };

      const totalImpact = policies.reduce((sum, policyId) => {
        return sum + (policyImpacts[policyId] || 0);
      }, 0);

      const projectedAQI = Math.max(0, baseAQI + totalImpact);

      // Generate simulated forecast
      const forecast = await storage.getForecast(zoneId, 24);
      const simulatedForecast = forecast.map(point => ({
        ...point,
        aqi: Math.max(0, point.aqi + totalImpact),
      }));

      res.json({
        currentAQI: baseAQI,
        projectedAQI,
        totalImpact,
        policies: policies.map(id => ({
          id,
          impact: policyImpacts[id] || 0,
        })),
        forecast: simulatedForecast,
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to simulate policy impact" });
    }
  });

  // POST /api/report - Submit citizen report
  app.post("/api/report", async (req, res) => {
    try {
      const validation = insertReportSchema.safeParse(req.body);

      if (!validation.success) {
        return res.status(400).json({ error: validation.error.errors });
      }

      const report = await storage.createReport(validation.data);

      res.json({
        success: true,
        report,
        message: "Report submitted successfully. Thank you for contributing to cleaner air!"
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to submit report" });
    }
  });

  // GET /api/reports - Get recent reports
  app.get("/api/reports", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const reports = await storage.getRecentReports(limit);
      res.json(reports);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch reports" });
    }
  });

  // POST /api/chat - AI chatbot endpoint
  app.post("/api/chat", async (req, res) => {
    try {
      const validation = chatRequestSchema.safeParse(req.body);

      if (!validation.success) {
        return res.status(400).json({ error: validation.error.errors });
      }

      const { message, language, context } = validation.data;

      const detectedLang = language || detectLanguage(message);
      const englishMessage = detectedLang !== "en"
        ? await translateText(message, "en")
        : message;

      const aiResult = await handleChatResponse(englishMessage, context || []);
      const translatedResponse = detectedLang !== "en"
        ? await translateText(aiResult.response, detectedLang)
        : aiResult.response;

      res.json({
        response: translatedResponse,
        detectedLanguage: detectedLang,
        originalMessage: message,
        poweredBy: aiResult.poweredBy,
        suggestions: CHAT_SUGGESTIONS,
      });
    } catch (error) {
      console.error("Chat error:", error);
      res.status(500).json({ error: "Failed to process chat message" });
    }
  });

  app.post("/api/chatbot/message", async (req, res) => {
    try {
      const { message } = req.body || {};
      if (!message || typeof message !== "string") {
        return res.status(400).json({ error: "Message is required" });
      }

      const detectedLang = detectLanguage(message);
      const englishMessage = detectedLang !== "en"
        ? await translateText(message, "en")
        : message;

      const aiResult = await handleChatResponse(englishMessage);
      const translatedResponse = detectedLang !== "en"
        ? await translateText(aiResult.response, detectedLang)
        : aiResult.response;

      res.json({
        success: true,
        response: translatedResponse,
        timestamp: new Date().toISOString(),
        suggestions: CHAT_SUGGESTIONS,
        powered_by: aiResult.poweredBy,
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to process chatbot message" });
    }
  });

  app.get("/api/chatbot/history", (_req, res) => {
    res.json({
      success: true,
      session_id: "demo-session",
      history: [
        {
          role: "user",
          message: "What is AQI?",
          timestamp: new Date(Date.now() - 300000).toISOString(),
        },
        {
          role: "assistant",
          message: FALLBACK_RESPONSES.aqi,
          timestamp: new Date(Date.now() - 295000).toISOString(),
        },
      ],
    });
  });

  // Map API endpoints

  // GET /api/maps/search_city - Search for cities using Nominatim (OpenStreetMap)
  app.get("/api/maps/search_city", async (req, res) => {
    try {
      const q = req.query.q as string;
      if (!q) {
        return res.status(400).json({ error: "Query parameter 'q' is required" });
      }

      const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}`;
      const response = await fetch(url, {
        headers: { 'User-Agent': 'PraVayu-X/1.0' }
      });
      const result = await response.json();

      if (!result || result.length === 0) {
        return res.status(404).json({ error: "City not found" });
      }

      const city = result[0];
      res.json({
        name: city.display_name,
        lat: parseFloat(city.lat),
        lon: parseFloat(city.lon)
      });
    } catch (error) {
      console.error("City search error:", error);
      res.status(500).json({ error: "Failed to search city" });
    }
  });

  // Helper functions
  const classifyAQI = (aqi: number) => {
    if (aqi <= 50) return { label: "Good", color: "#2ECC71" };
    if (aqi <= 100) return { label: "Moderate", color: "#F1C40F" };
    if (aqi <= 150) return { label: "Unhealthy for Sensitive Groups", color: "#E67E22" };
    if (aqi <= 200) return { label: "Unhealthy", color: "#E74C3C" };
    if (aqi <= 300) return { label: "Very Unhealthy", color: "#8E44AD" };
    return { label: "Hazardous", color: "#6E2C00" };
  };

  const generateDemoData = (centerLat: number, centerLon: number) => {
    const demoStations = [];
    const stationNames = [
      "City Center Station", "North District Monitor", "South Industrial Zone",
      "East Residential Area", "West Commercial Hub", "Downtown Monitoring Site",
      "Airport Station", "Suburban Monitor"
    ];

    for (let i = 0; i < 8; i++) {
      const offsetLat = (Math.random() - 0.5) * 0.1;
      const offsetLon = (Math.random() - 0.5) * 0.1;
      const aqi = Math.floor(Math.random() * 200) + 20;
      const info = classifyAQI(aqi);

      demoStations.push({
        id: `demo-${i}`,
        name: stationNames[i],
        lat: centerLat + offsetLat,
        lon: centerLon + offsetLon,
        aqi: aqi,
        category: info.label,
        color: info.color,
        timestamp: new Date().toISOString()
      });
    }
    return demoStations;
  };

  // GET /api/maps/realtime_aqi - Fetch real-time AQI data from OpenAQ
  app.get("/api/maps/realtime_aqi", async (req, res) => {
    const lat = parseFloat(req.query.lat as string);
    const lon = parseFloat(req.query.lon as string);
    const radius = parseInt(req.query.radius as string) || 100000;

    if (isNaN(lat) || isNaN(lon)) {
      return res.status(400).json({ error: "Valid lat and lon are required" });
    }

    try {
      const url = `https://api.openaq.org/v2/latest?coordinates=${lat},${lon}&radius=${radius}&limit=100`;
      console.log(`[OpenAQ] Fetching from: ${url}`);

      const response = await fetch(url, {
        headers: { 'User-Agent': 'PraVayu-X/1.0' }
      });

      if (!response.ok) {
        throw new Error(`OpenAQ API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();

      if (!data.results || data.results.length === 0) {
        console.log(`[OpenAQ] No results found, using demo data`);
        return res.json({ stations: generateDemoData(lat, lon), source: "demo" });
      }

      const stations = data.results
        .filter((st: any) => st.measurements && st.measurements.length > 0 && st.coordinates)
        .map((st: any) => {
          let pm25List = st.measurements.filter((m: any) => m.parameter === "pm25");
          if (pm25List.length === 0) pm25List = st.measurements.filter((m: any) => m.parameter === "pm10");
          if (pm25List.length === 0) pm25List = st.measurements.filter((m: any) => m.value > 0);

          if (pm25List.length === 0) return null;

          const pm25 = Math.round(pm25List[0].value);
          const info = classifyAQI(pm25);

          return {
            id: st.id || st.location,
            name: st.location,
            lat: st.coordinates.latitude,
            lon: st.coordinates.longitude,
            aqi: pm25,
            category: info.label,
            color: info.color,
            timestamp: st.measurements[0].lastUpdated || new Date().toISOString()
          };
        })
        .filter((st: any) => st !== null);

      if (stations.length === 0) {
        console.log(`[OpenAQ] No valid stations after processing, using demo data`);
        return res.json({ stations: generateDemoData(lat, lon), source: "demo" });
      }

      res.json({ stations, source: "openaq" });
    } catch (error) {
      console.error("Real-time AQI error:", error);
      // Fallback to demo data on ANY error
      res.json({ stations: generateDemoData(lat, lon), source: "demo-fallback" });
    }
  });

  // POST /api/maps/safe_routes - Calculate routes using OSRM
  app.post("/api/maps/safe_routes", async (req, res) => {
    try {
      const { start_lat, start_lon, end_lat, end_lon } = req.body;

      if (!start_lat || !start_lon || !end_lat || !end_lon) {
        return res.status(400).json({ error: "All coordinates are required" });
      }

      const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${start_lon},${start_lat};${end_lon},${end_lat}?overview=full&geometries=geojson`;
      const response = await fetch(osrmUrl);
      const data = await response.json();

      if (!data.routes || data.routes.length === 0) {
        return res.status(500).json({ error: "Routing failed" });
      }

      const route = data.routes[0];
      res.json({
        route: route.geometry,
        distance_km: route.distance / 1000,
        duration_min: route.duration / 60
      });
    } catch (error) {
      console.error("Routing error:", error);
      res.status(500).json({ error: "Failed to calculate route" });
    }
  });

  // GET /api/maps/wind - Fetch wind data from Open-Meteo
  app.get("/api/maps/wind", async (req, res) => {
    try {
      const lat = parseFloat(req.query.lat as string);
      const lon = parseFloat(req.query.lon as string);

      if (isNaN(lat) || isNaN(lon)) {
        return res.status(400).json({ error: "Valid lat and lon are required" });
      }

      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=windspeed_10m,winddirection_10m`;
      const response = await fetch(url);
      const data = await response.json();

      if (!data.hourly) {
        return res.status(500).json({ error: "Wind API failed" });
      }

      res.json({
        speed: data.hourly.windspeed_10m[0],
        direction: data.hourly.winddirection_10m[0],
        timestamp: data.hourly.time[0]
      });
    } catch (error) {
      console.error("Wind data error:", error);
      res.status(500).json({ error: "Failed to fetch wind data" });
    }
  });

  // GET /api/maps/downscale - Proxy to FastAPI ML microservice
  app.get("/api/maps/downscale", async (req, res) => {
    try {
      const lat = req.query.lat as string;
      const lon = req.query.lon as string;

      if (!lat || !lon) {
        return res.status(400).json({ error: "lat and lon are required" });
      }

      const mlServiceUrl = `http://localhost:8001/downscale?lat=${lat}&lon=${lon}`;
      console.log(`[ML Service] Proxying to: ${mlServiceUrl}`);

      const response = await fetch(mlServiceUrl);

      if (!response.ok) {
        const text = await response.text();
        console.error(`[ML Service] Error ${response.status}: ${text}`);
        return res.status(response.status).json({ error: `ML Service error: ${response.status}` });
      }

      const data = await response.json();
      res.json(data);
    } catch (error) {
      console.error("ML downscaling error:", error);
      res.status(500).json({ error: "Failed to fetch downscaled AQI data. Ensure ML service is running on port 8000." });
    }
  });

  // POST /api/routing/calculate - Calculate routes with AQI exposure
  app.post("/api/routing/calculate", async (req, res) => {
    try {
      const { start, end } = req.body;

      if (!start || !end) {
        return res.status(400).json({ error: "Start and end locations are required" });
      }

      // Import routing service
      const { calculateRoute } = await import("./services/routing.js");

      const routes = await calculateRoute(start, end);

      res.json({
        success: true,
        routes
      });
    } catch (error: any) {
      console.error("Routing error:", error);
      res.status(500).json({
        error: error.message || "Failed to calculate routes",
        details: "Ensure ORS_API_KEY is configured in .env"
      });
    }
  });

  // Health check endpoint
  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      demoMode: process.env.DEMO_MODE === "true",
      features: {
        huggingFace: !!process.env.HUGGINGFACE_API_KEY,
        supabase: !!process.env.SUPABASE_URL,
        mapbox: !!process.env.VITE_MAPBOX_TOKEN,
      }
    });
  });

  const httpServer = createServer(app);
  return httpServer;
}
