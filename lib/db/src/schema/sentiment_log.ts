import { pgTable, serial, text, integer, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const sentimentLogTable = pgTable("sentiment_log", {
  id: serial("id").primaryKey(),
  constituencyId: integer("constituency_id"),
  text: text("text").notNull(),
  source: text("source").default("manual"),
  sentiment: text("sentiment").notNull(), // positive | negative | neutral
  score: real("score").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertSentimentLogSchema = createInsertSchema(sentimentLogTable).omit({ id: true, createdAt: true });
export type InsertSentimentLog = z.infer<typeof insertSentimentLogSchema>;
export type SentimentLog = typeof sentimentLogTable.$inferSelect;
