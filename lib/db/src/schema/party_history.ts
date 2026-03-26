import { pgTable, serial, text, integer, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const partyHistoryTable = pgTable("party_history", {
  id: serial("id").primaryKey(),
  party: text("party").notNull(),
  state: text("state"),
  year: integer("year").notNull(),
  seatsWon: integer("seats_won").default(0),
  seatsContested: integer("seats_contested").default(0),
  totalVotes: integer("total_votes").default(0),
  avgVoteShare: real("avg_vote_share"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertPartyHistorySchema = createInsertSchema(partyHistoryTable).omit({ id: true, createdAt: true });
export type InsertPartyHistory = z.infer<typeof insertPartyHistorySchema>;
export type PartyHistory = typeof partyHistoryTable.$inferSelect;
