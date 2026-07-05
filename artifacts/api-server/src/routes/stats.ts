import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, creatorStatsTable, visitorCountTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/stats", async (req, res) => {
  try {
    let [row] = await db.select().from(creatorStatsTable);
    if (!row) {
      [row] = await db.insert(creatorStatsTable).values({
        youtubeSubscribers: 0,
        tiktokFollowers: 0,
        instagramFollowers: 0,
        twitchFollowers: 0,
        kickFollowers: 0,
        totalVideos: 0,
        totalStreams: 0,
        currentGoalTitle: "Reach 1,000 Subscribers",
        currentGoalTarget: 1000,
        currentGoalCurrent: 0,
        currentGoalMessage: "Every subscriber counts. Let's get to 1K together!",
      }).returning();
    }
    res.json(serialize(row));
  } catch (e) {
    req.log.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/stats", async (req, res) => {
  try {
    const body = req.body as Record<string, any>;
    let [existing] = await db.select().from(creatorStatsTable);
    if (!existing) {
      [existing] = await db.insert(creatorStatsTable).values({}).returning();
    }
    const [row] = await db.update(creatorStatsTable).set({
      ...(body.youtubeSubscribers !== undefined && { youtubeSubscribers: Number(body.youtubeSubscribers) }),
      ...(body.youtubeViews !== undefined && { youtubeViews: Number(body.youtubeViews) }),
      ...(body.tiktokFollowers !== undefined && { tiktokFollowers: Number(body.tiktokFollowers) }),
      ...(body.instagramFollowers !== undefined && { instagramFollowers: Number(body.instagramFollowers) }),
      ...(body.twitchFollowers !== undefined && { twitchFollowers: Number(body.twitchFollowers) }),
      ...(body.kickFollowers !== undefined && { kickFollowers: Number(body.kickFollowers) }),
      ...(body.totalVideos !== undefined && { totalVideos: Number(body.totalVideos) }),
      ...(body.totalStreams !== undefined && { totalStreams: Number(body.totalStreams) }),
      ...(body.totalLikes !== undefined && { totalLikes: Number(body.totalLikes) }),
      ...(body.countriesReached !== undefined && { countriesReached: Number(body.countriesReached) }),
      ...(body.watchTimeHours !== undefined && { watchTimeHours: Number(body.watchTimeHours) }),
      ...(body.currentGoalTitle !== undefined && { currentGoalTitle: body.currentGoalTitle }),
      ...(body.currentGoalTarget !== undefined && { currentGoalTarget: Number(body.currentGoalTarget) }),
      ...(body.currentGoalCurrent !== undefined && { currentGoalCurrent: Number(body.currentGoalCurrent) }),
      ...(body.currentGoalMessage !== undefined && { currentGoalMessage: body.currentGoalMessage }),
      updatedAt: new Date(),
    }).where(eq(creatorStatsTable.id, existing.id)).returning();
    res.json(serialize(row));
  } catch (e) {
    req.log.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/stats/visitor", async (req, res) => {
  try {
    let [row] = await db.select().from(visitorCountTable);
    if (!row) {
      [row] = await db.insert(visitorCountTable).values({ total: 1 }).returning();
    } else {
      [row] = await db.update(visitorCountTable).set({ total: row.total + 1 }).where(eq(visitorCountTable.id, row.id)).returning();
    }
    res.json({ total: row.total });
  } catch (e) {
    req.log.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

function serialize(row: typeof creatorStatsTable.$inferSelect) {
  return { ...row, updatedAt: row.updatedAt.toISOString() };
}

export default router;
