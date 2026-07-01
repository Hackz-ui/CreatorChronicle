import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, streamStatusTable, streamScheduleTable } from "@workspace/db";
import { UpdateStreamStatusBody, CreateStreamScheduleEntryBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/stream/status", async (req, res) => {
  try {
    let [row] = await db.select().from(streamStatusTable);
    if (!row) {
      [row] = await db.insert(streamStatusTable).values({ isLive: false }).returning();
    }
    res.json(serialize(row));
  } catch (e) {
    req.log.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/stream/status", async (req, res) => {
  try {
    const body = UpdateStreamStatusBody.parse(req.body);
    let [existing] = await db.select().from(streamStatusTable);
    if (!existing) {
      [existing] = await db.insert(streamStatusTable).values({ isLive: false }).returning();
    }
    const [row] = await db.update(streamStatusTable).set({
      isLive: body.isLive,
      ...(body.platform !== undefined && { platform: body.platform }),
      ...(body.title !== undefined && { title: body.title }),
      ...(body.game !== undefined && { game: body.game }),
      ...(body.viewerCount !== undefined && { viewerCount: body.viewerCount }),
      ...(body.streamUrl !== undefined && { streamUrl: body.streamUrl }),
      updatedAt: new Date(),
    }).where(eq(streamStatusTable.id, existing.id)).returning();
    res.json(serialize(row));
  } catch (e) {
    req.log.error(e);
    res.status(400).json({ error: "Bad request" });
  }
});

router.get("/stream/schedule", async (req, res) => {
  try {
    const rows = await db.select().from(streamScheduleTable).orderBy(desc(streamScheduleTable.scheduledAt));
    res.json(rows.map(serializeSchedule));
  } catch (e) {
    req.log.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/stream/schedule", async (req, res) => {
  try {
    const body = CreateStreamScheduleEntryBody.parse(req.body);
    const [row] = await db.insert(streamScheduleTable).values({
      title: body.title,
      scheduledAt: body.scheduledAt,
      platform: body.platform,
      game: body.game ?? null,
      description: body.description ?? null,
    }).returning();
    res.status(201).json(serializeSchedule(row));
  } catch (e) {
    req.log.error(e);
    res.status(400).json({ error: "Bad request" });
  }
});

function serialize(row: typeof streamStatusTable.$inferSelect) {
  return { ...row, updatedAt: row.updatedAt.toISOString() };
}

function serializeSchedule(row: typeof streamScheduleTable.$inferSelect) {
  return { ...row, createdAt: row.createdAt.toISOString() };
}

export default router;
