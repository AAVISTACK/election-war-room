import { pgTable, serial, text, integer, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const constituenciesTable = pgTable("constituencies", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  state: text("state").notNull(),
  district: text("district"),
  totalVoters: integer("total_voters"),
  totalVotesCast: integer("total_votes_cast"),
  turnoutPercent: real("turnout_percent"),
  winningParty: text("winning_party"),
  winningCandidate: text("winning_candidate"),
  winningVotes: integer("winning_votes"),
  margin: integer("margin"),
  year: integer("year"),
  strengthScore: real("strength_score"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertConstituencySchema = createInsertSchema(constituenciesTable).omit({ id: true, createdAt: true });
export type InsertConstituency = z.infer<typeof insertConstituencySchema>;
export type Constituency = typeof constituenciesTable.$inferSelect;
