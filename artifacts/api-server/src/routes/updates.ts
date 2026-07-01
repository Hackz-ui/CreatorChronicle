import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, updatesTable, commentsTable } from "@workspace/db";
import {
  CreateUpdateBody,
  UpdateUpdateBody,
  CreateUpdateCommentBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/updates", async (req, res) => {
  try {
    const { pinned, featured, category, limit = "20", offset = "0" } = req.query as Record<string, string>;
    let query = db.select().from(updatesTable).orderBy(desc(updatesTable.createdAt));
    const rows = await query;
    let filtered = rows;
    if (pinned === "true") filtered = filtered.filter((r) => r.pinned);
    if (featured === "true") filtered = filtered.filter((r) => r.featured);
    if (category) filtered = filtered.filter((r) => r.category === category);
    const paginated = filtered.slice(Number(offset), Number(offset) + Number(limit));
    res.json(paginated.map(serialize));
  } catch (e) {
    req.log.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/updates", async (req, res) => {
  try {
    const body = CreateUpdateBody.parse(req.body);
    const [row] = await db.insert(updatesTable).values({
      title: body.title,
      description: body.description,
      images: (body.images as string[] | undefined) ?? [],
      videos: (body.videos as string[] | undefined) ?? [],
      category: body.category ?? null,
      pinned: body.pinned ?? false,
      featured: body.featured ?? false,
    }).returning();
    res.status(201).json(serialize(row));
  } catch (e) {
    req.log.error(e);
    res.status(400).json({ error: "Bad request" });
  }
});

router.get("/updates/featured", async (req, res) => {
  try {
    const rows = await db.select().from(updatesTable).orderBy(desc(updatesTable.createdAt));
    res.json(rows.filter((r) => r.featured || r.pinned).map(serialize));
  } catch (e) {
    req.log.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/updates/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [row] = await db.select().from(updatesTable).where(eq(updatesTable.id, id));
    if (!row) return void res.status(404).json({ error: "Not found" });
    res.json(serialize(row));
  } catch (e) {
    req.log.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/updates/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const body = UpdateUpdateBody.parse(req.body);
    const [row] = await db.update(updatesTable).set({
      ...(body.title !== undefined && { title: body.title }),
      ...(body.description !== undefined && { description: body.description }),
      ...(body.images !== undefined && { images: body.images as string[] }),
      ...(body.videos !== undefined && { videos: body.videos as string[] }),
      ...(body.category !== undefined && { category: body.category }),
      ...(body.pinned !== undefined && { pinned: body.pinned }),
      ...(body.featured !== undefined && { featured: body.featured }),
    }).where(eq(updatesTable.id, id)).returning();
    if (!row) return void res.status(404).json({ error: "Not found" });
    res.json(serialize(row));
  } catch (e) {
    req.log.error(e);
    res.status(400).json({ error: "Bad request" });
  }
});

router.delete("/updates/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(updatesTable).where(eq(updatesTable.id, id));
    res.status(204).send();
  } catch (e) {
    req.log.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/updates/:id/like", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [row] = await db.select().from(updatesTable).where(eq(updatesTable.id, id));
    if (!row) return void res.status(404).json({ error: "Not found" });
    const [updated] = await db.update(updatesTable).set({ likes: (row.likes ?? 0) + 1 }).where(eq(updatesTable.id, id)).returning();
    res.json({ likes: updated.likes });
  } catch (e) {
    req.log.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/updates/:id/comments", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const rows = await db.select().from(commentsTable).where(eq(commentsTable.updateId, id)).orderBy(desc(commentsTable.createdAt));
    res.json(rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() })));
  } catch (e) {
    req.log.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/updates/:id/comments", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const body = CreateUpdateCommentBody.parse(req.body);
    const [row] = await db.insert(commentsTable).values({ updateId: id, author: body.author, text: body.text }).returning();
    res.status(201).json({ ...row, createdAt: row.createdAt.toISOString() });
  } catch (e) {
    req.log.error(e);
    res.status(400).json({ error: "Bad request" });
  }
});

function serialize(row: typeof updatesTable.$inferSelect) {
  return { ...row, createdAt: row.createdAt.toISOString() };
}

export default router;
