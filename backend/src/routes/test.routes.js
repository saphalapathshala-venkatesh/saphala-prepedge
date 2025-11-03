import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.middleware.js";
import {
  createTest,
  updateTest,
  listTests,
  publishTest,
  unpublishTest,
  softDeleteTest
} from "../controllers/test.controller.js";

import multer from "multer";
import {
  addQuestionToTest,
  listQuestionsForTest,
  bulkUploadQuestions
} from "../controllers/question.controller.js";

const router = Router();

const upload = multer({ storage: multer.memoryStorage() });

router.use(requireAuth);

router.get("/", listTests);
router.post("/", requireRole("owner", "admin"), createTest);
router.patch("/:id", requireRole("owner", "admin"), updateTest);
router.post("/:id/publish", requireRole("owner", "admin"), publishTest);
router.post("/:id/unpublish", requireRole("owner", "admin"), unpublishTest);
router.delete("/:id", requireRole("owner", "admin"), softDeleteTest);

// ----- Question-related routes -----

// List questions for a test (optionally by section)
router.get("/:id/questions", listQuestionsForTest);

// Add a single question manually
router.post(
  "/:id/questions",
  requireRole("owner", "admin"),
  addQuestionToTest
);

// Bulk upload MCQ questions from DOCX
router.post(
  "/:id/bulk-upload",
  requireRole("owner", "admin"),
  upload.single("file"),
  bulkUploadQuestions
);

export default router;
