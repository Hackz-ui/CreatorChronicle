import { Router, type IRouter } from "express";

const router: IRouter = Router();

router.post("/admin/auth", (req, res) => {
  const { password } = req.body as { password?: string };
  const expected = process.env.ADMIN_PASSWORD;

  if (!expected) {
    req.log.error("ADMIN_PASSWORD env var not set");
    return void res.status(500).json({ ok: false, error: "Server misconfigured" });
  }

  if (password === expected) {
    return void res.json({ ok: true });
  }

  res.status(401).json({ ok: false, error: "Wrong password" });
});

export default router;
