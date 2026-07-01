import { Router, type IRouter } from "express";
import { eq, asc } from "drizzle-orm";
import { db, dreamsTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/dreams", async (req, res) => {
  try {
    const { status, category } = req.query as Record<string, string>;
    const rows = await db.select().from(dreamsTable).orderBy(asc(dreamsTable.priority));
    let filtered = rows;
    if (status) filtered = filtered.filter((r) => r.status === status);
    if (category) filtered = filtered.filter((r) => r.category === category);
    res.json(filtered.map(serialize));
  } catch (e) {
    req.log.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/dreams", async (req, res) => {
  try {
    const body = req.body as Record<string, any>;
    const [row] = await db.insert(dreamsTable).values({
      title: body.title,
      description: body.description ?? "",
      category: body.category ?? "General",
      progress: body.progress ?? 0,
      status: body.status ?? "active",
      priority: body.priority ?? 5,
      difficulty: body.difficulty ?? null,
      deadline: body.deadline ?? null,
      completedDate: body.completedDate ?? null,
      reward: body.reward ?? null,
      notes: body.notes ?? null,
      milestoneBadge: body.milestoneBadge ?? null,
      photos: body.photos ?? [],
      story: body.story ?? null,
    }).returning();
    res.status(201).json(serialize(row));
  } catch (e) {
    req.log.error(e);
    res.status(400).json({ error: "Bad request" });
  }
});

router.get("/dreams/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [row] = await db.select().from(dreamsTable).where(eq(dreamsTable.id, id));
    if (!row) return void res.status(404).json({ error: "Not found" });
    res.json(serialize(row));
  } catch (e) {
    req.log.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/dreams/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const body = req.body as Record<string, any>;
    const [row] = await db.update(dreamsTable).set({
      ...(body.title !== undefined && { title: body.title }),
      ...(body.description !== undefined && { description: body.description }),
      ...(body.category !== undefined && { category: body.category }),
      ...(body.progress !== undefined && { progress: body.progress }),
      ...(body.status !== undefined && { status: body.status }),
      ...(body.priority !== undefined && { priority: body.priority }),
      ...(body.difficulty !== undefined && { difficulty: body.difficulty }),
      ...(body.deadline !== undefined && { deadline: body.deadline }),
      ...(body.completedDate !== undefined && { completedDate: body.completedDate }),
      ...(body.reward !== undefined && { reward: body.reward }),
      ...(body.notes !== undefined && { notes: body.notes }),
      ...(body.milestoneBadge !== undefined && { milestoneBadge: body.milestoneBadge }),
      ...(body.photos !== undefined && { photos: body.photos }),
      ...(body.story !== undefined && { story: body.story }),
    }).where(eq(dreamsTable.id, id)).returning();
    if (!row) return void res.status(404).json({ error: "Not found" });
    res.json(serialize(row));
  } catch (e) {
    req.log.error(e);
    res.status(400).json({ error: "Bad request" });
  }
});

router.delete("/dreams/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(dreamsTable).where(eq(dreamsTable.id, id));
    res.status(204).send();
  } catch (e) {
    req.log.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

function serialize(row: typeof dreamsTable.$inferSelect) {
  return { ...row, createdAt: row.createdAt.toISOString() };
}

export default router;
