import mongoose from "mongoose";

const QuestionSchema = new mongoose.Schema(
  {
    testId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Test",
      required: true
    },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true
    },
    subjectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subject"
    },
    topic: { type: String },

    // section / sub-section positioning
    sectionIndex: { type: Number, default: 0 }, // 0-based
    subSectionIndex: { type: Number, default: -1 }, // -1 = no sub-section
    questionNumber: { type: Number, required: true }, // 1,2,3... per section

    questionType: {
      type: String,
      enum: ["MCQ_SINGLE"],
      default: "MCQ_SINGLE"
    },

    text: { type: String, required: true }, // full multi-line question text

    options: [
      {
        label: { type: String }, // "A", "B", "C", "D"
        text: { type: String }
      }
    ],
    correctIndex: { type: Number, required: true }, // 0-3

    solution: { type: String },

    difficulty: {
      type: String,
      enum: ["EASY", "MEDIUM", "HARD"],
      default: "MEDIUM"
    },

    marks: { type: Number, default: 1 },
    negativeMarks: { type: Number, default: 0 },

    deleted: { type: Boolean, default: false }
  },
  { timestamps: true }
);

// Unique per test + section + questionNumber
QuestionSchema.index(
  { testId: 1, sectionIndex: 1, subSectionIndex: 1, questionNumber: 1 },
  { unique: true }
);

export const Question = mongoose.model("Question", QuestionSchema);
