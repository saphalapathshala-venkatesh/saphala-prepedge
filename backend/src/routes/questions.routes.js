import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.middleware.js";
import {
  updateQuestion,
  duplicateQuestion
} from "../controllers/question.controller.js";

const router = Router();

router.use(requireAuth);

router.patch("/:id", requireRole("owner", "admin"), updateQuestion);
router.post("/:id/duplicate", requireRole("owner", "admin"), duplicateQuestion);

export default router;
