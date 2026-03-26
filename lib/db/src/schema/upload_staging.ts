import { pgTable, serial, text, integer, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const uploadStagingTable = pgTable("upload_staging", {
  id: serial("id").primaryKey(),
  uploadId: text("upload_id").notNull().unique(),
  filename: text("filename").notNull(),
  dataType: text("data_type").notNull(),
  columns: jsonb("columns").notNull(),
  rowCount: integer("row_count").notNull(),
  rawData: jsonb("raw_data").notNull(),
  status: text("status").default("pending"), // pending | imported | failed
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUploadStagingSchema = createInsertSchema(uploadStagingTable).omit({ id: true, createdAt: true });
export type InsertUploadStaging = z.infer<typeof insertUploadStagingSchema>;
export type UploadStaging = typeof uploadStagingTable.$inferSelect;
