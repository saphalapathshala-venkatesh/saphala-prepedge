import { asyncHandler } from "../utils/asyncHandler.js";
import { TestSeries } from "../models/TestSeries.model.js";

export const createSeries = asyncHandler(async (req, res) => {
  const body = req.body || {};
  if (!body.title || !body.categoryId) {
    return res.status(400).json({ ok: false, message: "title and categoryId are required" });
  }
  const data = await TestSeries.create(body);
  res.json({ ok: true, data });
});

export const updateSeries = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const data = await TestSeries.findOneAndUpdate({ _id: id, deleted: { $ne: true } }, req.body, {
    new: true
  });
  if (!data) return res.status(404).json({ ok: false, message: "Series not found" });
  res.json({ ok: true, data });
});

export const listSeries = asyncHandler(async (req, res) => {
  const { q, categoryId, status } = req.query;
  const filter = { deleted: { $ne: true } };
  if (categoryId) filter.categoryId = categoryId;
  if (status) filter.status = status;
  if (q) filter.title = { $regex: q, $options: "i" };

  const data = await TestSeries.find(filter).sort({ createdAt: -1 });
  res.json({ ok: true, data });
});

export const publishSeries = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const data = await TestSeries.findOneAndUpdate({ _id: id }, { status: "published" }, { new: true });
  if (!data) return res.status(404).json({ ok: false, message: "Series not found" });
  res.json({ ok: true, data });
});

export const unpublishSeries = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const data = await TestSeries.findOneAndUpdate({ _id: id }, { status: "draft" }, { new: true });
  if (!data) return res.status(404).json({ ok: false, message: "Series not found" });
  res.json({ ok: true, data });
});

export const softDeleteSeries = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const data = await TestSeries.findOneAndUpdate({ _id: id }, { deleted: true }, { new: true });
  if (!data) return res.status(404).json({ ok: false, message: "Series not found" });
  res.json({ ok: true, data });
});

export const reorderSeriesTests = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { testOrder } = req.body; // array of test IDs
  if (!Array.isArray(testOrder)) {
    return res.status(400).json({ ok: false, message: "testOrder must be an array" });
  }
  const data = await TestSeries.findOneAndUpdate({ _id: id }, { testOrder }, { new: true });
  if (!data) return res.status(404).json({ ok: false, message: "Series not found" });
  res.json({ ok: true, data });
});
