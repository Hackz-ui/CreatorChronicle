import { Router, type IRouter } from "express";
import { eq, asc } from "drizzle-orm";
import { db, storyChaptersTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/story", async (req, res) => {
  try {
    const rows = await db.select().from(storyChaptersTable).orderBy(asc(storyChaptersTable.order));
    res.json(rows.map(serialize));
  } catch (e) {
    req.log.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/story", async (req, res) => {
  try {
    const body = req.body as Record<string, any>;
    const [row] = await db.insert(storyChaptersTable).values({
      title: body.title,
      slug: body.slug ?? body.title?.toLowerCase().replace(/\s+/g, "-"),
      order: body.order ?? 1,
      content: body.content ?? "",
      summary: body.summary ?? null,
      images: body.images ?? [],
      videos: body.videos ?? [],
    }).returning();
    res.status(201).json(serialize(row));
  } catch (e) {
    req.log.error(e);
    res.status(400).json({ error: "Bad request" });
  }
});

router.get("/story/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [row] = await db.select().from(storyChaptersTable).where(eq(storyChaptersTable.id, id));
    if (!row) return void res.status(404).json({ error: "Not found" });
    res.json(serialize(row));
  } catch (e) {
    req.log.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/story/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const body = req.body as Record<string, any>;
    const [row] = await db.update(storyChaptersTable).set({
      ...(body.title !== undefined && { title: body.title }),
      ...(body.slug !== undefined && { slug: body.slug }),
      ...(body.order !== undefined && { order: body.order }),
      ...(body.content !== undefined && { content: body.content }),
      ...(body.summary !== undefined && { summary: body.summary }),
      ...(body.images !== undefined && { images: body.images }),
      ...(body.videos !== undefined && { videos: body.videos }),
    }).where(eq(storyChaptersTable.id, id)).returning();
    if (!row) return void res.status(404).json({ error: "Not found" });
    res.json(serialize(row));
  } catch (e) {
    req.log.error(e);
    res.status(400).json({ error: "Bad request" });
  }
});

router.delete("/story/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(storyChaptersTable).where(eq(storyChaptersTable.id, id));
    res.status(204).send();
  } catch (e) {
    req.log.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

function serialize(row: typeof storyChaptersTable.$inferSelect) {
  return { ...row, createdAt: row.createdAt.toISOString() };
}

export default router;
