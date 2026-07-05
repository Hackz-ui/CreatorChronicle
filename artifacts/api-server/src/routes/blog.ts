import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, blogPostsTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/blog", async (req, res) => {
  try {
    const { tag, all } = req.query as Record<string, string>;
    let rows = await db.select().from(blogPostsTable).orderBy(desc(blogPostsTable.createdAt));
    if (all !== "true") rows = rows.filter((r) => r.published);
    if (tag) rows = rows.filter((r) => (r.tags as string[]).includes(tag));
    res.json(rows.map(serialize));
  } catch (e) {
    req.log.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/blog", async (req, res) => {
  try {
    const body = req.body as Record<string, any>;
    const [row] = await db.insert(blogPostsTable).values({
      title: body.title,
      content: body.content ?? "",
      excerpt: body.excerpt ?? null,
      coverImage: body.coverImage ?? null,
      tags: body.tags ?? [],
      published: body.published ?? false,
    }).returning();
    res.status(201).json(serialize(row));
  } catch (e) {
    req.log.error(e);
    res.status(400).json({ error: "Bad request" });
  }
});

router.get("/blog/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [row] = await db.select().from(blogPostsTable).where(eq(blogPostsTable.id, id));
    if (!row) return void res.status(404).json({ error: "Not found" });
    res.json(serialize(row));
  } catch (e) {
    req.log.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/blog/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const body = req.body as Record<string, any>;
    const [row] = await db.update(blogPostsTable).set({
      ...(body.title !== undefined && { title: body.title }),
      ...(body.content !== undefined && { content: body.content }),
      ...(body.excerpt !== undefined && { excerpt: body.excerpt }),
      ...(body.coverImage !== undefined && { coverImage: body.coverImage }),
      ...(body.tags !== undefined && { tags: body.tags }),
      ...(body.published !== undefined && { published: body.published }),
      updatedAt: new Date(),
    }).where(eq(blogPostsTable.id, id)).returning();
    if (!row) return void res.status(404).json({ error: "Not found" });
    res.json(serialize(row));
  } catch (e) {
    req.log.error(e);
    res.status(400).json({ error: "Bad request" });
  }
});

router.delete("/blog/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(blogPostsTable).where(eq(blogPostsTable.id, id));
    res.status(204).send();
  } catch (e) {
    req.log.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

function serialize(row: typeof blogPostsTable.$inferSelect) {
  return { ...row, createdAt: row.createdAt.toISOString(), updatedAt: row.updatedAt.toISOString() };
}

export default router;
