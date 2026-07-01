import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, socialLinksTable } from "@workspace/db";

const router: IRouter = Router();

const DEFAULT_PLATFORMS = [
  { platform: "youtube", url: "", handle: "" },
  { platform: "tiktok", url: "", handle: "" },
  { platform: "twitch", url: "", handle: "" },
  { platform: "kick", url: "", handle: "" },
  { platform: "instagram", url: "", handle: "" },
  { platform: "twitter", url: "", handle: "" },
  { platform: "facebook", url: "", handle: "" },
  { platform: "discord", url: "", handle: "" },
  { platform: "email", url: "", handle: "" },
];

router.get("/social-links", async (req, res) => {
  try {
    let rows = await db.select().from(socialLinksTable);
    if (rows.length === 0) {
      rows = await db.insert(socialLinksTable).values(DEFAULT_PLATFORMS).returning();
    }
    res.json(rows.map(serialize));
  } catch (e) {
    req.log.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/social-links/:platform", async (req, res) => {
  try {
    const { platform } = req.params;
    const { url, handle } = req.body as { url?: string; handle?: string };
    const [existing] = await db.select().from(socialLinksTable).where(eq(socialLinksTable.platform, platform));
    if (!existing) {
      const [row] = await db.insert(socialLinksTable).values({ platform, url: url || "", handle: handle || "" }).returning();
      return res.json(serialize(row));
    }
    const [row] = await db.update(socialLinksTable)
      .set({ ...(url !== undefined && { url }), ...(handle !== undefined && { handle }), updatedAt: new Date() })
      .where(eq(socialLinksTable.platform, platform))
      .returning();
    res.json(serialize(row));
  } catch (e) {
    req.log.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

function serialize(row: typeof socialLinksTable.$inferSelect) {
  return { ...row, updatedAt: row.updatedAt.toISOString() };
}

export default router;
