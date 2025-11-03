import mongoose from "mongoose";

const PricingSchema = new mongoose.Schema(
  {
    isPaid: { type: Boolean, default: false },
    mrp: { type: Number, default: 0 },
    price: { type: Number, default: 0 }, // selling price
    discountPct: { type: Number, default: 0 }
  },
  { _id: false }
);

const ValiditySchema = new mongoose.Schema(
  {
    mode: { type: String, enum: ["NONE", "ROLLING_MONTHS", "FIXED_RANGE"], default: "NONE" },
    months: { type: Number, default: 0 }, // for ROLLING_MONTHS
    startAt: { type: Date }, // for FIXED_RANGE
    endAt: { type: Date } // for FIXED_RANGE
  },
  { _id: false }
);

const SeriesSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    bannerUrl: { type: String }, // YouTube thumbnail size
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
    testCountHint: { type: Number }, // optional "No. of tests"
    schedulePdfUrl: { type: String }, // optional PDF visible pre-purchase
    pricing: PricingSchema,
    freeTestsCount: { type: Number, default: 0 }, // if paid: how many free
    attachMode: {
      sellAsIndividualCourse: { type: Boolean, default: false },
      attachToExistingCourse: { type: Boolean, default: false }
    },
    status: { type: String, enum: ["draft", "published"], default: "draft" },
    validity: ValiditySchema,
    // ordering of test IDs inside series (drag & drop)
    testOrder: [{ type: mongoose.Schema.Types.ObjectId, ref: "Test" }],
    // soft delete
    deleted: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export const TestSeries = mongoose.model("TestSeries", SeriesSchema);
