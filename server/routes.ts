import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertReportSchema, chatRequestSchema, simulationRequestSchema } from "@shared/schema";
import { z } from "zod";

// Hugging Face API integration
async function callHuggingFaceAPI(message: string, context: any[] = []): Promise<string> {
  const apiKey = process.env.HUGGINGFACE_API_KEY;
  const demoMode = process.env.DEMO_MODE === "true" || !apiKey;

  if (demoMode) {
    // Demo mode fallback responses
    const responses = [
      "In demo mode: Air quality is affected by various factors including vehicular emissions, industrial pollution, and weather conditions. PM2.5 and PM10 are the primary pollutants of concern.",
      "In demo mode: To improve air quality, consider using public transport, reducing vehicle usage during peak pollution hours, and supporting green initiatives in your community.",
      "In demo mode: The Air Quality Index (AQI) ranges from 0-500. Values above 150 are considered unhealthy, and above 300 are hazardous. Always check local AQI before outdoor activities.",
    ];
    return responses[Math.floor(Math.random() * responses.length)];
  }

  try {
    const response = await fetch(
      "https://api-inference.huggingface.co/models/facebook/blenderbot-400M-distill",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          inputs: message,
          parameters: {
            max_length: 200,
            temperature: 0.7,
          },
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`Hugging Face API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data[0]?.generated_text || "I'm having trouble processing that request.";
  } catch (error) {
    console.error("Hugging Face API error:", error);
    return "I'm currently experiencing technical difficulties. Please try again later.";
  }
}

// Translation API (simple fallback for demo)
async function translateText(text: string, targetLang: string): Promise<string> {
  // In demo mode or without translation API, return original text
  // In production, integrate with Google Translate API or similar
  const demoMode = process.env.DEMO_MODE === "true";
  
  if (demoMode) {
    return text; // No translation in demo mode
  }

  // TODO: Implement translation API integration
  return text;
}

// Detect language (simple heuristic)
function detectLanguage(text: string): string {
  // Simple detection - check for Devanagari script for Hindi
  const hindiPattern = /[\u0900-\u097F]/;
  if (hindiPattern.test(text)) {
    return "hi";
  }
  return "en";
}

export async function registerRoutes(app: Express): Promise<Server> {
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

      // Detect language if not provided
      const detectedLang = language || detectLanguage(message);
      
      // Translate to English if needed (for processing)
      const englishMessage = detectedLang !== "en" 
        ? await translateText(message, "en")
        : message;

      // Get response from Hugging Face
      const englishResponse = await callHuggingFaceAPI(englishMessage, context || []);

      // Translate back if needed
      const finalResponse = detectedLang !== "en"
        ? await translateText(englishResponse, detectedLang)
        : englishResponse;

      res.json({
        response: finalResponse,
        detectedLanguage: detectedLang,
        originalMessage: message,
      });
    } catch (error) {
      console.error("Chat error:", error);
      res.status(500).json({ error: "Failed to process chat message" });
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
