import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const socialLinksTable = pgTable("social_links", {
  id: serial("id").primaryKey(),
  platform: text("platform").notNull(),
  url: text("url").notNull().default(""),
  handle: text("handle").default(""),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertSocialLinkSchema = createInsertSchema(socialLinksTable).omit({ id: true, updatedAt: true });
export type InsertSocialLink = z.infer<typeof insertSocialLinkSchema>;
export type SocialLink = typeof socialLinksTable.$inferSelect;
