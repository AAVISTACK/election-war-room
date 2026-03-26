import { pgTable, serial, text, integer, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const boothDataTable = pgTable("booth_data", {
  id: serial("id").primaryKey(),
  boothNumber: text("booth_number"),
  constituencyId: integer("constituency_id").notNull(),
  totalVoters: integer("total_voters"),
  totalVotesCast: integer("total_votes_cast"),
  turnoutPercent: real("turnout_percent"),
  year: integer("year"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertBoothDataSchema = createInsertSchema(boothDataTable).omit({ id: true, createdAt: true });
export type InsertBoothData = z.infer<typeof insertBoothDataSchema>;
export type BoothData = typeof boothDataTable.$inferSelect;
