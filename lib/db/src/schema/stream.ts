import { pgTable, serial, boolean, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const streamStatusTable = pgTable("stream_status", {
  id: serial("id").primaryKey(),
  isLive: boolean("is_live").default(false).notNull(),
  platform: text("platform"),
  title: text("title"),
  game: text("game"),
  viewerCount: integer("viewer_count"),
  streamUrl: text("stream_url"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertStreamStatusSchema = createInsertSchema(streamStatusTable).omit({ id: true, updatedAt: true });
export type InsertStreamStatus = z.infer<typeof insertStreamStatusSchema>;
export type StreamStatus = typeof streamStatusTable.$inferSelect;

export const streamScheduleTable = pgTable("stream_schedule", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  scheduledAt: text("scheduled_at").notNull(),
  platform: text("platform").notNull(),
  game: text("game"),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertStreamScheduleSchema = createInsertSchema(streamScheduleTable).omit({ id: true, createdAt: true });
export type InsertStreamSchedule = z.infer<typeof insertStreamScheduleSchema>;
export type StreamSchedule = typeof streamScheduleTable.$inferSelect;
