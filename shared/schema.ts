import { pgTable, text, serial, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const analysisLogs = pgTable("analysis_logs", {
  id: serial("id").primaryKey(),
  medicineName: text("medicine_name"),
  imageUrl: text("image_url"),
  aiResponse: jsonb("ai_response").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertAnalysisLogSchema = createInsertSchema(analysisLogs).omit({ 
  id: true, 
  createdAt: true 
});

export type AnalysisLog = typeof analysisLogs.$inferSelect;
export type InsertAnalysisLog = z.infer<typeof insertAnalysisLogSchema>;

// Response type for the AI analysis
export const analysisResponseSchema = z.object({
  overview: z.object({
    name: z.string(),
    type: z.string(),
  }),
  uses: z.array(z.string()),
  mechanism: z.string(),
  usage: z.string(),
  sideEffects: z.array(z.string()),
  warningSigns: z.array(z.string()),
  precautions: z.string(),
  disclaimer: z.string(),
});

export type AnalysisResponse = z.infer<typeof analysisResponseSchema>;
