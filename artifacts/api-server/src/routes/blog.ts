import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, blogPostsTable } from "@workspace/db";
import { CreateBlogPostBody, UpdateBlogPostBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/blog", async (req, res) => {
  try {
    const { tag } = req.query as Record<string, string>;
    const rows = await db.select().from(blogPostsTable).where(eq(blogPostsTable.published, true)).orderBy(desc(blogPostsTable.createdAt));
    let filtered = rows;
    if (tag) filtered = filtered.filter((r) => (r.tags as string[]).includes(tag));
    res.json(filtered.map(serialize));
  } catch (e) {
    req.log.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/blog", async (req, res) => {
  try {
    const body = CreateBlogPostBody.parse(req.body);
    const [row] = await db.insert(blogPostsTable).values({
      title: body.title,
      content: body.content,
      excerpt: body.excerpt ?? null,
      coverImage: body.coverImage ?? null,
      tags: (body.tags as string[] | undefined) ?? [],
      published: body.published ?? true,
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
    const body = UpdateBlogPostBody.parse(req.body);
    const [row] = await db.update(blogPostsTable).set({
      ...(body.title !== undefined && { title: body.title }),
      ...(body.content !== undefined && { content: body.content }),
      ...(body.excerpt !== undefined && { excerpt: body.excerpt }),
      ...(body.coverImage !== undefined && { coverImage: body.coverImage }),
      ...(body.tags !== undefined && { tags: body.tags as string[] }),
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
