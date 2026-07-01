import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, achievementsTable } from "@workspace/db";
import { CreateAchievementBody, UpdateAchievementBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/achievements", async (req, res) => {
  try {
    const { platform } = req.query as Record<string, string>;
    const rows = await db.select().from(achievementsTable).orderBy(desc(achievementsTable.achievedDate));
    let filtered = rows;
    if (platform) filtered = filtered.filter((r) => r.platform === platform);
    res.json(filtered.map(serialize));
  } catch (e) {
    req.log.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/achievements", async (req, res) => {
  try {
    const body = CreateAchievementBody.parse(req.body);
    const [row] = await db.insert(achievementsTable).values({
      title: body.title,
      description: body.description,
      platform: body.platform,
      image: body.image ?? null,
      achievedDate: body.achievedDate,
      story: body.story ?? null,
      milestoneValue: body.milestoneValue ?? null,
    }).returning();
    res.status(201).json(serialize(row));
  } catch (e) {
    req.log.error(e);
    res.status(400).json({ error: "Bad request" });
  }
});

router.get("/achievements/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [row] = await db.select().from(achievementsTable).where(eq(achievementsTable.id, id));
    if (!row) return void res.status(404).json({ error: "Not found" });
    res.json(serialize(row));
  } catch (e) {
    req.log.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/achievements/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const body = UpdateAchievementBody.parse(req.body);
    const [row] = await db.update(achievementsTable).set({
      ...(body.title !== undefined && { title: body.title }),
      ...(body.description !== undefined && { description: body.description }),
      ...(body.platform !== undefined && { platform: body.platform }),
      ...(body.image !== undefined && { image: body.image }),
      ...(body.achievedDate !== undefined && { achievedDate: body.achievedDate }),
      ...(body.story !== undefined && { story: body.story }),
      ...(body.milestoneValue !== undefined && { milestoneValue: body.milestoneValue }),
    }).where(eq(achievementsTable.id, id)).returning();
    if (!row) return void res.status(404).json({ error: "Not found" });
    res.json(serialize(row));
  } catch (e) {
    req.log.error(e);
    res.status(400).json({ error: "Bad request" });
  }
});

router.delete("/achievements/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(achievementsTable).where(eq(achievementsTable.id, id));
    res.status(204).send();
  } catch (e) {
    req.log.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

function serialize(row: typeof achievementsTable.$inferSelect) {
  return { ...row, createdAt: row.createdAt.toISOString() };
}

export default router;
