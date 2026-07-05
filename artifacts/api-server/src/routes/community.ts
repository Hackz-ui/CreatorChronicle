import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, communityMessagesTable, pollsTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/community/messages", async (req, res) => {
  try {
    const { all } = req.query as Record<string, string>;
    let rows = await db.select().from(communityMessagesTable).orderBy(desc(communityMessagesTable.createdAt));
    if (all !== "true") {
      rows = rows.filter((r) => r.approved);
    }
    res.json(rows.map(serialize));
  } catch (e) {
    req.log.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/community/messages", async (req, res) => {
  try {
    const body = req.body as Record<string, any>;
    const [row] = await db.insert(communityMessagesTable).values({
      name: body.name,
      text: body.text,
      type: body.type ?? "message",
      country: body.country ?? null,
      approved: body.approved ?? false,
    }).returning();
    res.status(201).json(serialize(row));
  } catch (e) {
    req.log.error(e);
    res.status(400).json({ error: "Bad request" });
  }
});

router.put("/community/messages/:id/approve", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [row] = await db.update(communityMessagesTable)
      .set({ approved: true })
      .where(eq(communityMessagesTable.id, id))
      .returning();
    if (!row) return void res.status(404).json({ error: "Not found" });
    res.json(serialize(row));
  } catch (e) {
    req.log.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/community/messages/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(communityMessagesTable).where(eq(communityMessagesTable.id, id));
    res.status(204).send();
  } catch (e) {
    req.log.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/community/polls", async (req, res) => {
  try {
    const rows = await db.select().from(pollsTable).orderBy(desc(pollsTable.createdAt));
    res.json(rows.map(serializePoll));
  } catch (e) {
    req.log.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/community/polls", async (req, res) => {
  try {
    const body = req.body as Record<string, any>;
    const options = (body.options as string[]).map((text: string, idx: number) => ({ id: idx + 1, text, votes: 0 }));
    const [row] = await db.insert(pollsTable).values({
      question: body.question,
      options,
      active: body.active ?? true,
    }).returning();
    res.status(201).json(serializePoll(row));
  } catch (e) {
    req.log.error(e);
    res.status(400).json({ error: "Bad request" });
  }
});

router.post("/community/polls/:id/vote", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const body = req.body as Record<string, any>;
    const [poll] = await db.select().from(pollsTable).where(eq(pollsTable.id, id));
    if (!poll) return void res.status(404).json({ error: "Not found" });
    const options = (poll.options as { id: number; text: string; votes: number }[]).map((o) =>
      o.id === body.optionId ? { ...o, votes: o.votes + 1 } : o
    );
    const [updated] = await db.update(pollsTable).set({ options }).where(eq(pollsTable.id, id)).returning();
    res.json(serializePoll(updated));
  } catch (e) {
    req.log.error(e);
    res.status(400).json({ error: "Bad request" });
  }
});

function serialize(row: typeof communityMessagesTable.$inferSelect) {
  return { ...row, createdAt: row.createdAt.toISOString() };
}

function serializePoll(row: typeof pollsTable.$inferSelect) {
  return { ...row, createdAt: row.createdAt.toISOString() };
}

export default router;
