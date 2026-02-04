import { db } from "./db";
import { analysisLogs, type InsertAnalysisLog, type AnalysisLog } from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  logAnalysis(log: InsertAnalysisLog): Promise<AnalysisLog>;
  getLogs(): Promise<AnalysisLog[]>;
}

export class DatabaseStorage implements IStorage {
  async logAnalysis(log: InsertAnalysisLog): Promise<AnalysisLog> {
    const [entry] = await db.insert(analysisLogs).values(log).returning();
    return entry;
  }

  async getLogs(): Promise<AnalysisLog[]> {
    return await db.select().from(analysisLogs);
  }
}

export const storage = new DatabaseStorage();
