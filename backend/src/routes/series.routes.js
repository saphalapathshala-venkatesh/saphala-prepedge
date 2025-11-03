import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.middleware.js";
import {
  createSeries,
  updateSeries,
  listSeries,
  publishSeries,
  unpublishSeries,
  softDeleteSeries,
  reorderSeriesTests
} from "../controllers/series.controller.js";

const router = Router();

router.use(requireAuth); // all require auth

router.get("/", listSeries);
router.post("/", requireRole("owner", "admin"), createSeries);
router.patch("/:id", requireRole("owner", "admin"), updateSeries);
router.post("/:id/publish", requireRole("owner", "admin"), publishSeries);
router.post("/:id/unpublish", requireRole("owner", "admin"), unpublishSeries);
router.post("/:id/reorder", requireRole("owner", "admin"), reorderSeriesTests);
router.delete("/:id", requireRole("owner", "admin"), softDeleteSeries);

export default router;
