import mongoose from "mongoose";

const SectionTimeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    questions: { type: Number, required: true },
    timeSec: { type: Number, required: true },
    // optional sub-sections counts/time (locked later)
    subSections: [
      {
        name: String,
        questions: Number,
        timeSec: Number
      }
    ]
  },
  { _id: false }
);

const PriceFlagsSchema = new mongoose.Schema(
  {
    isFree: { type: Boolean, default: false },
    sellIndividually: { type: Boolean, default: false },
    mrp: { type: Number, default: 0 },
    price: { type: Number, default: 0 },
    discountPct: { type: Number, default: 0 }
  },
  { _id: false }
);

const ValiditySchema = new mongoose.Schema(
  {
    mode: { type: String, enum: ["NONE", "ROLLING_MONTHS", "FIXED_RANGE"], default: "NONE" },
    months: { type: Number, default: 0 },
    startAt: { type: Date },
    endAt: { type: Date }
  },
  { _id: false }
);

const TestSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
    totalQuestions: { type: Number, default: 0 },
    totalTimeSec: { type: Number, default: 0 }, // mins & secs → seconds
    settings: {
      multiSection: { type: Boolean, default: false },
      sectionalTimer: { type: Boolean, default: false },
      sections: [SectionTimeSchema]
    },
    price: PriceFlagsSchema,
    seriesLinks: [{ type: mongoose.Schema.Types.ObjectId, ref: "TestSeries" }], // added to series
    status: { type: String, enum: ["draft", "published"], default: "draft" },
    validity: ValiditySchema,
    deleted: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export const Test = mongoose.model("Test", TestSchema);
