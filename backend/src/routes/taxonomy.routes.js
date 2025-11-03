import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.middleware.js";
import { createCategory, listCategories, createSubject, listSubjects } from "../controllers/taxonomy.controller.js";

const router = Router();

router.get("/categories", requireAuth, listCategories);
router.post("/categories", requireAuth, requireRole("owner", "admin"), createCategory);

router.get("/subjects", requireAuth, listSubjects);
router.post("/subjects", requireAuth, requireRole("owner", "admin"), createSubject);

export default router;
