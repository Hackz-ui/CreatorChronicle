import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const storyChaptersTable = pgTable("story_chapters", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  order: integer("order").notNull(),
  content: text("content").notNull(),
  summary: text("summary"),
  images: text("images").array().default([]),
  videos: text("videos").array().default([]),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertStoryChapterSchema = createInsertSchema(storyChaptersTable).omit({ id: true, createdAt: true });
export type InsertStoryChapter = z.infer<typeof insertStoryChapterSchema>;
export type StoryChapter = typeof storyChaptersTable.$inferSelect;
