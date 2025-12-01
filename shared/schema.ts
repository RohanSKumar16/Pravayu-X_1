import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, real, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table (existing)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// AQI Zones table
export const zones = pgTable("zones", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  lat: real("lat").notNull(),
  lng: real("lng").notNull(),
  aqi: integer("aqi").notNull(),
  pollutants: jsonb("pollutants"),
  lastUpdated: timestamp("last_updated").defaultNow(),
});

export const insertZoneSchema = createInsertSchema(zones).omit({
  id: true,
  lastUpdated: true,
});

export type InsertZone = z.infer<typeof insertZoneSchema>;
export type Zone = typeof zones.$inferSelect;

// Citizen Reports table
export const reports = pgTable("reports", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  location: text("location").notNull(),
  issueType: text("issue_type").notNull(),
  description: text("description").notNull(),
  photoUrl: text("photo_url"),
  lat: real("lat"),
  lng: real("lng"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertReportSchema = createInsertSchema(reports).omit({
  id: true,
  createdAt: true,
});

export type InsertReport = z.infer<typeof insertReportSchema>;
export type Report = typeof reports.$inferSelect;

// Forecast data (in-memory or cached)
export interface ForecastPoint {
  time: string;
  aqi: number;
  pollutants?: {
    pm25?: number;
    pm10?: number;
    no2?: number;
    o3?: number;
  };
}

export interface ZoneData {
  id: string;
  name: string;
  lat: number;
  lng: number;
  aqi: number;
  pollutants?: any;
}

export interface PollutionSource {
  source: string;
  percentage: number;
  description?: string;
}

export interface PolicySimulation {
  policyId: string;
  impact: number;
  description: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  language?: string;
}

// API Request/Response types
export const chatRequestSchema = z.object({
  message: z.string(),
  language: z.string().optional(),
  context: z.array(z.object({
    role: z.enum(["user", "assistant"]),
    content: z.string(),
  })).optional(),
});

export type ChatRequest = z.infer<typeof chatRequestSchema>;

export const simulationRequestSchema = z.object({
  zoneId: z.string(),
  policies: z.array(z.string()),
  baseAQI: z.number(),
});

export type SimulationRequest = z.infer<typeof simulationRequestSchema>;

export const forecastingRequestSchema = z.object({
  horizons: z.array(z.number().int().positive()).nonempty().default([6, 12, 24, 48]),
});

export type ForecastingRequest = z.infer<typeof forecastingRequestSchema>;

export const hotspotRequestSchema = z.object({
  region: z.string().default("Delhi"),
  threshold: z.number().int().min(50).max(500).default(150),
});

export type HotspotRequest = z.infer<typeof hotspotRequestSchema>;

export const sourceInfluenceRequestSchema = z.object({
  location: z.string().default("Delhi"),
  radius_km: z.number().min(5).max(200).default(50),
});

export type SourceInfluenceRequest = z.infer<typeof sourceInfluenceRequestSchema>;

export const explainabilityRequestSchema = z.object({
  model_type: z.string().default("forecasting"),
  num_features: z.number().int().min(1).max(13).default(10),
});

export type ExplainabilityRequest = z.infer<typeof explainabilityRequestSchema>;

export const chatbotMessageSchema = z.object({
  message: z.string().min(1),
  session_id: z.string().optional(),
});

export type ChatbotMessage = z.infer<typeof chatbotMessageSchema>;
