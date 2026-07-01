import { Router, type IRouter } from "express";
import { db, worldPinsTable } from "@workspace/db";
import { CreateWorldPinBody } from "@workspace/api-zod";
import { desc } from "drizzle-orm";

const router: IRouter = Router();

router.get("/world/pins", async (req, res) => {
  try {
    const rows = await db.select().from(worldPinsTable).orderBy(desc(worldPinsTable.createdAt));
    res.json(rows.map(serialize));
  } catch (e) {
    req.log.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/world/pins", async (req, res) => {
  try {
    const body = CreateWorldPinBody.parse(req.body);
    const [row] = await db.insert(worldPinsTable).values({
      country: body.country,
      city: body.city ?? null,
      name: body.name ?? null,
      lat: body.lat ?? null,
      lng: body.lng ?? null,
    }).returning();
    res.status(201).json(serialize(row));
  } catch (e) {
    req.log.error(e);
    res.status(400).json({ error: "Bad request" });
  }
});

router.get("/world/stats", async (_req, res) => {
  try {
    const rows = await db.select().from(worldPinsTable);
    const countryMap: Record<string, number> = {};
    for (const r of rows) {
      countryMap[r.country] = (countryMap[r.country] ?? 0) + 1;
    }
    const topCountries = Object.entries(countryMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([country, count]) => ({ country, count }));
    res.json({
      totalFans: rows.length,
      totalCountries: Object.keys(countryMap).length,
      topCountries,
    });
  } catch (e) {
    res.status(500).json({ error: "Internal server error" });
  }
});

function serialize(row: typeof worldPinsTable.$inferSelect) {
  return { ...row, createdAt: row.createdAt.toISOString() };
}

export default router;
