import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, timelineEventsTable } from "@workspace/db";
import { CreateTimelineEventBody, UpdateTimelineEventBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/timeline", async (req, res) => {
  try {
    const { category, year } = req.query as Record<string, string>;
    const rows = await db.select().from(timelineEventsTable).orderBy(desc(timelineEventsTable.date));
    let filtered = rows;
    if (category) filtered = filtered.filter((r) => r.category === category);
    if (year) filtered = filtered.filter((r) => r.date.startsWith(year));
    res.json(filtered.map(serialize));
  } catch (e) {
    req.log.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/timeline", async (req, res) => {
  try {
    const body = CreateTimelineEventBody.parse(req.body);
    const [row] = await db.insert(timelineEventsTable).values({
      date: body.date,
      title: body.title,
      description: body.description,
      photos: (body.photos as string[] | undefined) ?? [],
      videos: (body.videos as string[] | undefined) ?? [],
      location: body.location ?? null,
      category: body.category,
    }).returning();
    res.status(201).json(serialize(row));
  } catch (e) {
    req.log.error(e);
    res.status(400).json({ error: "Bad request" });
  }
});

router.get("/timeline/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [row] = await db.select().from(timelineEventsTable).where(eq(timelineEventsTable.id, id));
    if (!row) return void res.status(404).json({ error: "Not found" });
    res.json(serialize(row));
  } catch (e) {
    req.log.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/timeline/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const body = UpdateTimelineEventBody.parse(req.body);
    const [row] = await db.update(timelineEventsTable).set({
      ...(body.date !== undefined && { date: body.date }),
      ...(body.title !== undefined && { title: body.title }),
      ...(body.description !== undefined && { description: body.description }),
      ...(body.photos !== undefined && { photos: body.photos as string[] }),
      ...(body.videos !== undefined && { videos: body.videos as string[] }),
      ...(body.location !== undefined && { location: body.location }),
      ...(body.category !== undefined && { category: body.category }),
    }).where(eq(timelineEventsTable.id, id)).returning();
    if (!row) return void res.status(404).json({ error: "Not found" });
    res.json(serialize(row));
  } catch (e) {
    req.log.error(e);
    res.status(400).json({ error: "Bad request" });
  }
});

router.delete("/timeline/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(timelineEventsTable).where(eq(timelineEventsTable.id, id));
    res.status(204).send();
  } catch (e) {
    req.log.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

function serialize(row: typeof timelineEventsTable.$inferSelect) {
  return { ...row, createdAt: row.createdAt.toISOString() };
}

export default router;
