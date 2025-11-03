import { asyncHandler } from "../utils/asyncHandler.js";
import { Test } from "../models/Test.model.js";
import mongoose from "mongoose";

export const createTest = asyncHandler(async (req, res) => {
  const body = req.body || {};
  if (!body.title || !body.categoryId) {
    return res.status(400).json({ ok: false, message: "title and categoryId are required" });
  }
  const data = await Test.create(body);
  res.json({ ok: true, data });
});

export const updateTest = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const data = await Test.findOneAndUpdate({ _id: id, deleted: { $ne: true } }, req.body, {
    new: true
  });
  if (!data) return res.status(404).json({ ok: false, message: "Test not found" });
  res.json({ ok: true, data });
});

export const listTests = asyncHandler(async (req, res) => {
  const { q, categoryId, status, seriesId } = req.query;
  const filter = { deleted: { $ne: true } };
  if (categoryId) filter.categoryId = categoryId;
  if (status) filter.status = status;
  if (q) filter.title = { $regex: q, $options: "i" };
  if (seriesId) filter.seriesLinks = new mongoose.Types.ObjectId(seriesId);

  const data = await Test.find(filter).sort({ createdAt: -1 });
  res.json({ ok: true, data });
});

export const publishTest = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const data = await Test.findOneAndUpdate({ _id: id }, { status: "published" }, { new: true });
  if (!data) return res.status(404).json({ ok: false, message: "Test not found" });
  res.json({ ok: true, data });
});

export const unpublishTest = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const data = await Test.findOneAndUpdate({ _id: id }, { status: "draft" }, { new: true });
  if (!data) return res.status(404).json({ ok: false, message: "Test not found" });
  res.json({ ok: true, data });
});

export const softDeleteTest = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const data = await Test.findOneAndUpdate({ _id: id }, { deleted: true }, { new: true });
  if (!data) return res.status(404).json({ ok: false, message: "Test not found" });
  res.json({ ok: true, data });
});
