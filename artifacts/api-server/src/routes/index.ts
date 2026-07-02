import { Router, type IRouter } from "express";
import healthRouter from "./health";
import updatesRouter from "./updates";
import timelineRouter from "./timeline";
import storyRouter from "./story";
import dreamsRouter from "./dreams";
import achievementsRouter from "./achievements";
import galleryRouter from "./gallery";
import videosRouter from "./videos";
import communityRouter from "./community";
import statsRouter from "./stats";
import blogRouter from "./blog";
import worldRouter from "./world";
import streamRouter from "./stream";
import socialLinksRouter from "./social-links";
import siteSettingsRouter from "./site-settings";
import adminAuthRouter from "./admin-auth";

const router: IRouter = Router();

router.use(adminAuthRouter);
router.use(healthRouter);
router.use(updatesRouter);
router.use(timelineRouter);
router.use(storyRouter);
router.use(dreamsRouter);
router.use(achievementsRouter);
router.use(galleryRouter);
router.use(videosRouter);
router.use(communityRouter);
router.use(statsRouter);
router.use(blogRouter);
router.use(worldRouter);
router.use(streamRouter);
router.use(socialLinksRouter);
router.use(siteSettingsRouter);

export default router;
