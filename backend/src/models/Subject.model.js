import mongoose from "mongoose";

const SubjectSchema = new mongoose.Schema(
  {
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true, index: true },
    name: { type: String, required: true },
    slug: { type: String, required: true },
    thumbnailUrl: { type: String }
  },
  { timestamps: true }
);

SubjectSchema.index({ categoryId: 1, name: 1 }, { unique: true });

export const Subject = mongoose.model("Subject", SubjectSchema);
