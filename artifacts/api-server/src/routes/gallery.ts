import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, galleryItemsTable } from "@workspace/db";
import { CreateGalleryItemBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/gallery", async (req, res) => {
  try {
    const { category, type } = req.query as Record<string, string>;
    const rows = await db.select().from(galleryItemsTable).orderBy(desc(galleryItemsTable.createdAt));
    let filtered = rows;
    if (category) filtered = filtered.filter((r) => r.category === category);
    if (type) filtered = filtered.filter((r) => r.type === type);
    res.json(filtered.map(serialize));
  } catch (e) {
    req.log.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/gallery", async (req, res) => {
  try {
    const body = CreateGalleryItemBody.parse(req.body);
    const [row] = await db.insert(galleryItemsTable).values({
      url: body.url,
      type: body.type,
      category: body.category,
      caption: body.caption ?? null,
    }).returning();
    res.status(201).json(serialize(row));
  } catch (e) {
    req.log.error(e);
    res.status(400).json({ error: "Bad request" });
  }
});

router.delete("/gallery/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(galleryItemsTable).where(eq(galleryItemsTable.id, id));
    res.status(204).send();
  } catch (e) {
    req.log.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

function serialize(row: typeof galleryItemsTable.$inferSelect) {
  return { ...row, createdAt: row.createdAt.toISOString() };
}

export default router;
