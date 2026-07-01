import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, videosTable } from "@workspace/db";
import { CreateVideoBody, UpdateVideoBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/videos", async (req, res) => {
  try {
    const { platform, category, search } = req.query as Record<string, string>;
    const rows = await db.select().from(videosTable).orderBy(desc(videosTable.createdAt));
    let filtered = rows;
    if (platform) filtered = filtered.filter((r) => r.platform === platform);
    if (category) filtered = filtered.filter((r) => r.category === category);
    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter((r) => r.title.toLowerCase().includes(q));
    }
    res.json(filtered.map(serialize));
  } catch (e) {
    req.log.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/videos", async (req, res) => {
  try {
    const body = CreateVideoBody.parse(req.body);
    const [row] = await db.insert(videosTable).values({
      title: body.title,
      url: body.url,
      thumbnail: body.thumbnail ?? null,
      platform: body.platform,
      category: body.category,
      views: body.views ?? null,
      duration: body.duration ?? null,
      publishedAt: body.publishedAt ?? null,
    }).returning();
    res.status(201).json(serialize(row));
  } catch (e) {
    req.log.error(e);
    res.status(400).json({ error: "Bad request" });
  }
});

router.patch("/videos/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const body = UpdateVideoBody.parse(req.body);
    const [row] = await db.update(videosTable).set({
      ...(body.title !== undefined && { title: body.title }),
      ...(body.url !== undefined && { url: body.url }),
      ...(body.thumbnail !== undefined && { thumbnail: body.thumbnail }),
      ...(body.platform !== undefined && { platform: body.platform }),
      ...(body.category !== undefined && { category: body.category }),
      ...(body.views !== undefined && { views: body.views }),
      ...(body.duration !== undefined && { duration: body.duration }),
      ...(body.publishedAt !== undefined && { publishedAt: body.publishedAt }),
    }).where(eq(videosTable.id, id)).returning();
    if (!row) return void res.status(404).json({ error: "Not found" });
    res.json(serialize(row));
  } catch (e) {
    req.log.error(e);
    res.status(400).json({ error: "Bad request" });
  }
});

router.delete("/videos/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(videosTable).where(eq(videosTable.id, id));
    res.status(204).send();
  } catch (e) {
    req.log.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

function serialize(row: typeof videosTable.$inferSelect) {
  return { ...row, createdAt: row.createdAt.toISOString() };
}

export default router;
