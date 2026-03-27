import { pgTable, text, serial, real, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const claimsTable = pgTable("claims", {
  id: serial("id").primaryKey(),
  claimNumber: text("claim_number").notNull().unique(),
  claimantName: text("claimant_name").notNull(),
  type: text("type").notNull(),
  status: text("status").notNull().default("Pending"),
  priority: text("priority").notNull().default("Medium"),
  department: text("department").notNull(),
  amount: real("amount").notNull(),
  description: text("description").notNull().default(""),
  aiRecommendation: text("ai_recommendation").notNull().default("Pending AI Analysis"),
  aiConfidence: real("ai_confidence").notNull().default(0),
  aiSummary: text("ai_summary").notNull().default(""),
  daysOpen: integer("days_open").notNull().default(0),
  submittedAt: timestamp("submitted_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertClaimSchema = createInsertSchema(claimsTable).omit({
  id: true,
  claimNumber: true,
  aiRecommendation: true,
  aiConfidence: true,
  aiSummary: true,
  daysOpen: true,
  submittedAt: true,
  updatedAt: true,
});

export type InsertClaim = z.infer<typeof insertClaimSchema>;
export type Claim = typeof claimsTable.$inferSelect;
