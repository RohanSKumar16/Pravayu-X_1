import { 
  type User, 
  type InsertUser, 
  type Zone, 
  type InsertZone,
  type Report,
  type InsertReport,
  type ForecastPoint,
  type PollutionSource,
  type ZoneData
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Zone methods
  getAllZones(): Promise<Zone[]>;
  getZone(id: string): Promise<Zone | undefined>;
  updateZoneAQI(id: string, aqi: number): Promise<Zone | undefined>;
  
  // Report methods
  createReport(report: InsertReport): Promise<Report>;
  getRecentReports(limit?: number): Promise<Report[]>;
  
  // Forecast methods (in-memory cache)
  getForecast(zoneId: string, hours: number): Promise<ForecastPoint[]>;
  
  // Pollution source methods
  getPollutionSources(zoneId: string): Promise<PollutionSource[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private zones: Map<string, Zone>;
  private reports: Map<string, Report>;
  private forecasts: Map<string, ForecastPoint[]>;
  private sources: Map<string, PollutionSource[]>;

  constructor() {
    this.users = new Map();
    this.zones = new Map();
    this.reports = new Map();
    this.forecasts = new Map();
    this.sources = new Map();
    
    // Initialize with demo zones
    this.initializeDemoData();
  }

  private initializeDemoData() {
    const demoZones: Zone[] = [
      {
        id: "zone-1",
        name: "Connaught Place",
        lat: 28.6315,
        lng: 77.2167,
        aqi: 195,
        pollutants: { pm25: 145, pm10: 198, no2: 85, o3: 42 },
        lastUpdated: new Date(),
      },
      {
        id: "zone-2",
        name: "Dwarka",
        lat: 28.5921,
        lng: 77.0460,
        aqi: 178,
        pollutants: { pm25: 132, pm10: 185, no2: 78, o3: 38 },
        lastUpdated: new Date(),
      },
      {
        id: "zone-3",
        name: "Rohini",
        lat: 28.7495,
        lng: 77.0736,
        aqi: 165,
        pollutants: { pm25: 118, pm10: 172, no2: 72, o3: 35 },
        lastUpdated: new Date(),
      },
      {
        id: "zone-4",
        name: "Anand Vihar",
        lat: 28.6469,
        lng: 77.3158,
        aqi: 205,
        pollutants: { pm25: 158, pm10: 212, no2: 92, o3: 45 },
        lastUpdated: new Date(),
      },
    ];

    demoZones.forEach(zone => this.zones.set(zone.id, zone));

    // Initialize pollution sources
    const demoSources: PollutionSource[] = [
      { source: "Vehicles", percentage: 35, description: "Traffic and vehicle emissions" },
      { source: "Industry", percentage: 28, description: "Industrial emissions and factories" },
      { source: "Construction", percentage: 18, description: "Construction dust and activities" },
      { source: "Biomass Burning", percentage: 12, description: "Crop burning and biomass" },
      { source: "Other", percentage: 7, description: "Other miscellaneous sources" },
    ];

    demoZones.forEach(zone => {
      this.sources.set(zone.id, demoSources);
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getAllZones(): Promise<Zone[]> {
    return Array.from(this.zones.values());
  }

  async getZone(id: string): Promise<Zone | undefined> {
    return this.zones.get(id);
  }

  async updateZoneAQI(id: string, aqi: number): Promise<Zone | undefined> {
    const zone = this.zones.get(id);
    if (zone) {
      zone.aqi = aqi;
      zone.lastUpdated = new Date();
      this.zones.set(id, zone);
      return zone;
    }
    return undefined;
  }

  async createReport(insertReport: InsertReport): Promise<Report> {
    const id = randomUUID();
    const report: Report = {
      ...insertReport,
      id,
      lat: insertReport.lat ?? null,
      lng: insertReport.lng ?? null,
      photoUrl: insertReport.photoUrl ?? null,
      createdAt: new Date(),
    };
    this.reports.set(id, report);
    return report;
  }

  async getRecentReports(limit: number = 10): Promise<Report[]> {
    const reports = Array.from(this.reports.values())
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0))
      .slice(0, limit);
    return reports;
  }

  async getForecast(zoneId: string, hours: number): Promise<ForecastPoint[]> {
    const cached = this.forecasts.get(`${zoneId}-${hours}`);
    if (cached) return cached;

    // Generate forecast data
    const zone = await this.getZone(zoneId);
    if (!zone) return [];

    const forecast: ForecastPoint[] = [];
    const baseAQI = zone.aqi;

    for (let i = 0; i < hours; i++) {
      const variation = Math.sin(i / 3) * 20 + (Math.random() - 0.5) * 10;
      const aqi = Math.max(0, Math.round(baseAQI + variation));
      
      const time = new Date();
      time.setHours(time.getHours() + i);
      
      forecast.push({
        time: time.toISOString(),
        aqi,
        pollutants: {
          pm25: Math.round(aqi * 0.7),
          pm10: Math.round(aqi * 1.05),
          no2: Math.round(aqi * 0.45),
          o3: Math.round(aqi * 0.22),
        },
      });
    }

    this.forecasts.set(`${zoneId}-${hours}`, forecast);
    return forecast;
  }

  async getPollutionSources(zoneId: string): Promise<PollutionSource[]> {
    return this.sources.get(zoneId) || [];
  }
}

export const storage = new MemStorage();
