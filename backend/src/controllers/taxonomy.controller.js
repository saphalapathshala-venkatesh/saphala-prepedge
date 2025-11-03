// backend/src/controllers/taxonomy.controller.js
import { asyncHandler } from "../utils/asyncHandler.js";
import { Category } from "../models/Category.model.js";
import { Subject } from "../models/Subject.model.js";

function slugify(str) {
  return str
    .toString()
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

// ---------- Category ----------
export const createCategory = asyncHandler(async (req, res) => {
  const { name } = req.body;
  if (!name) {
    return res.status(400).json({ ok: false, message: "Category name required" });
  }
  const slug = slugify(name);
  const data = await Category.create({ name, slug });
  res.json({ ok: true, data });
});

export const listCategories = asyncHandler(async (_req, res) => {
  const data = await Category.find().sort({ name: 1 });
  res.json({ ok: true, data });
});

// ---------- Subject ----------
export const createSubject = asyncHandler(async (req, res) => {
  const { categoryId, name, thumbnailUrl } = req.body;
  if (!categoryId || !name) {
    return res.status(400).json({ ok: false, message: "categoryId and name required" });
  }
  const slug = slugify(name);
  const data = await Subject.create({ categoryId, name, slug, thumbnailUrl });
  res.json({ ok: true, data });
});

export const listSubjects = asyncHandler(async (req, res) => {
  const { categoryId } = req.query;
  const filter = categoryId ? { categoryId } : {};
  const data = await Subject.find(filter).sort({ name: 1 });
  res.json({ ok: true, data });
});
