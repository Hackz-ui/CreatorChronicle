import { pgTable, serial, integer, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const creatorStatsTable = pgTable("creator_stats", {
  id: serial("id").primaryKey(),
  youtubeSubscribers: integer("youtube_subscribers"),
  youtubeViews: integer("youtube_views"),
  tiktokFollowers: integer("tiktok_followers"),
  instagramFollowers: integer("instagram_followers"),
  twitchFollowers: integer("twitch_followers"),
  kickFollowers: integer("kick_followers"),
  totalVideos: integer("total_videos"),
  totalStreams: integer("total_streams"),
  totalLikes: integer("total_likes"),
  countriesReached: integer("countries_reached"),
  watchTimeHours: integer("watch_time_hours"),
  currentGoalTitle: text("current_goal_title"),
  currentGoalTarget: integer("current_goal_target"),
  currentGoalCurrent: integer("current_goal_current"),
  currentGoalMessage: text("current_goal_message"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertCreatorStatsSchema = createInsertSchema(creatorStatsTable).omit({ id: true, updatedAt: true });
export type InsertCreatorStats = z.infer<typeof insertCreatorStatsSchema>;
export type CreatorStats = typeof creatorStatsTable.$inferSelect;

export const visitorCountTable = pgTable("visitor_count", {
  id: serial("id").primaryKey(),
  total: integer("total").default(0).notNull(),
});
