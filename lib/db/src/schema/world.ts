import { pgTable, serial, text, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const worldPinsTable = pgTable("world_pins", {
  id: serial("id").primaryKey(),
  country: text("country").notNull(),
  city: text("city"),
  name: text("name"),
  lat: real("lat"),
  lng: real("lng"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertWorldPinSchema = createInsertSchema(worldPinsTable).omit({ id: true, createdAt: true });
export type InsertWorldPin = z.infer<typeof insertWorldPinSchema>;
export type WorldPin = typeof worldPinsTable.$inferSelect;
