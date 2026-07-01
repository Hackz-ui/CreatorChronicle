import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const dreamsTable = pgTable("dreams", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: text("category").default("General").notNull(),
  progress: integer("progress").default(0).notNull(),
  status: text("status").default("active").notNull(),
  priority: integer("priority").default(5).notNull(),
  difficulty: text("difficulty"),
  deadline: text("deadline"),
  completedDate: text("completed_date"),
  reward: text("reward"),
  notes: text("notes"),
  milestoneBadge: text("milestone_badge"),
  photos: text("photos").array().default([]),
  story: text("story"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertDreamSchema = createInsertSchema(dreamsTable).omit({ id: true, createdAt: true });
export type InsertDream = z.infer<typeof insertDreamSchema>;
export type Dream = typeof dreamsTable.$inferSelect;
