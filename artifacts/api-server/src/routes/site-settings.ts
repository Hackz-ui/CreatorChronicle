import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, siteSettingsTable } from "@workspace/db";

const router: IRouter = Router();

const DEFAULTS: Record<string, string> = {
  profile_name: "Gilbert",
  profile_creator_name: "Speedorage",
  profile_country: "Ghana 🇬🇭",
  profile_dream: "Become one of the world's biggest streamers",
  profile_status: "Building my journey one step at a time.",
  about_me: "Hi, I'm Gilbert, also known as Speedorage. I'm an aspiring streamer from Ghana with a dream of entertaining people around the world. Every stream, every video, and every milestone is a step toward that dream. My biggest goal is to one day collaborate and stream with some of the world's biggest creators. This website is where I document my journey—from the very beginning to wherever it leads.",
  hero_tagline: "The Journey Has Begun",
  hero_title: "SPEEDORAGE (GILBERT)",
  footer_text: "The Journey is just beginning.",
  nav_links: JSON.stringify(["Home","Timeline","Story","Dreams","Achievements","Videos","Gallery","Updates","Blog","Community","Stream","Stats","Contact"]),
};

router.get("/site-settings", async (req, res) => {
  try {
    const rows = await db.select().from(siteSettingsTable);
    const map: Record<string, string> = {};
    for (const row of rows) {
      map[row.key] = row.value;
    }
    for (const [key, value] of Object.entries(DEFAULTS)) {
      if (!(key in map)) {
        await db.insert(siteSettingsTable).values({ key, value });
        map[key] = value;
      }
    }
    res.json(map);
  } catch (e) {
    req.log.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/site-settings", async (req, res) => {
  try {
    const updates = req.body as Record<string, string>;
    for (const [key, value] of Object.entries(updates)) {
      const [existing] = await db.select().from(siteSettingsTable).where(eq(siteSettingsTable.key, key));
      if (existing) {
        await db.update(siteSettingsTable).set({ value, updatedAt: new Date() }).where(eq(siteSettingsTable.key, key));
      } else {
        await db.insert(siteSettingsTable).values({ key, value });
      }
    }
    const rows = await db.select().from(siteSettingsTable);
    const map: Record<string, string> = {};
    for (const row of rows) map[row.key] = row.value;
    res.json(map);
  } catch (e) {
    req.log.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
