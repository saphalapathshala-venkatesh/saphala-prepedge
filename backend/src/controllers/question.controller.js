import { asyncHandler } from "../utils/asyncHandler.js";
import { Question } from "../models/Question.model.js";
import { Test } from "../models/Test.model.js";
import mammoth from "mammoth";

// ---------- Helpers ----------
const DIFF_MAP = {
  easy: "EASY",
  medium: "MEDIUM",
  hard: "HARD"
};

function normalizeDifficulty(value) {
  if (!value) return "MEDIUM";
  const v = String(value).trim().toLowerCase();
  return DIFF_MAP[v] || "MEDIUM";
}

function stripLeadingNumber(text) {
  if (!text) return "";
  return text.replace(/^\s*\d+[\).\s]+/, "").trim();
}

// Parse plain-text produced from DOCX into question objects
function parseMcqBulkText(text) {
  const lines = text.split(/\r?\n/).map((l) => l.trim());
  const questions = [];
  let i = 0;
  let qIndex = 0;

  while (i < lines.length) {
    // skip empty lines
    while (i < lines.length && !lines[i]) i++;
    if (i >= lines.length) break;

    let subject = "";
    let topic = "";
    let difficulty = "MEDIUM";
    let qText = "";
    let optA = "";
    let optB = "";
    let optC = "";
    let optD = "";
    let correct = "";
    let solution = "";
    let marks = 1;
    let negMarks = 0;

    // optional header fields before Q:
    while (i < lines.length && lines[i] && !/^q:/i.test(lines[i])) {
      const line = lines[i];
      if (/^subject:/i.test(line)) {
        subject = line.split(":")[1]?.trim() || "";
      } else if (/^topic:/i.test(line)) {
        topic = line.split(":")[1]?.trim() || "";
      } else if (/^difficulty:/i.test(line)) {
        difficulty = normalizeDifficulty(line.split(":")[1] || "");
      }
      i++;
    }

    // must have Q:
    while (i < lines.length && !/^q:/i.test(lines[i])) i++;
    if (i >= lines.length) break;
    i++; // skip "Q:"

    // accumulate question text until Option A:
    const qLines = [];
    while (i < lines.length && !/^option a:/i.test(lines[i])) {
      qLines.push(lines[i]);
      i++;
    }
    qText = stripLeadingNumber(qLines.join("\n").trim());

    function readOption(labelRegex) {
      if (i >= lines.length || !labelRegex.test(lines[i])) return "";
      i++; // skip label
      const buf = [];
      while (
        i < lines.length &&
        !/^option [b-d]:/i.test(lines[i]) &&
        !/^correct answer:/i.test(lines[i]) &&
        !/^solution:/i.test(lines[i]) &&
        !/^correct marks:/i.test(lines[i]) &&
        !/^negative marks:/i.test(lines[i])
      ) {
        buf.push(lines[i]);
        i++;
      }
      return buf.join("\n").trim();
    }

    optA = readOption(/^option a:/i);
    optB = readOption(/^option b:/i);
    optC = readOption(/^option c:/i);
    optD = readOption(/^option d:/i);

    // find Correct Answer:
    while (
      i < lines.length &&
      !/^correct answer:/i.test(lines[i]) &&
      !/^solution:/i.test(lines[i]) &&
      !/^correct marks:/i.test(lines[i]) &&
      !/^negative marks:/i.test(lines[i]) &&
      lines[i]
    ) {
      i++;
    }

    if (i < lines.length && /^correct answer:/i.test(lines[i])) {
      correct = (lines[i].split(":")[1] || "").trim().toUpperCase();
      i++;
    }

    // solution (optional)
    if (i < lines.length && /^solution:/i.test(lines[i])) {
      i++;
      const sLines = [];
      while (
        i < lines.length &&
        !/^correct marks:/i.test(lines[i]) &&
        !/^negative marks:/i.test(lines[i])
      ) {
        sLines.push(lines[i]);
        i++;
      }
      solution = sLines.join("\n").trim();
    }

    // marks (optional)
    if (i < lines.length && /^correct marks:/i.test(lines[i])) {
      const val = (lines[i].split(":")[1] || "").trim();
      marks = val ? Number(val) : 1;
      i++;
    }

    if (i < lines.length && /^negative marks:/i.test(lines[i])) {
      const val = (lines[i].split(":")[1] || "").trim();
      negMarks = val ? Number(val) : 0;
      i++;
    }

    // basic validations:
    const rowErrors = [];
    if (!qText) rowErrors.push("Question text is empty");
    if (!optA || !optB || !optC || !optD)
      rowErrors.push("All four options A–D are required");
    if (!["A", "B", "C", "D"].includes(correct))
      rowErrors.push("Correct Answer must be A, B, C, or D");

    if (rowErrors.length) {
      throw new Error(
        `Error in question ${qIndex + 1}: ${rowErrors.join("; ")}`
      );
    }

    const correctIndex = { A: 0, B: 1, C: 2, D: 3 }[correct];

    questions.push({
      subjectName: subject,
      topic,
      difficulty: normalizeDifficulty(difficulty),
      text: qText,
      options: [
        { label: "A", text: optA },
        { label: "B", text: optB },
        { label: "C", text: optC },
        { label: "D", text: optD }
      ],
      correctIndex,
      marks: isNaN(marks) ? 1 : marks,
      negativeMarks: isNaN(negMarks) ? 0 : negMarks,
      solution
    });

    qIndex++;
  }

  return questions;
}

// ---------- Controllers ----------

// Add a single question manually
export const addQuestionToTest = asyncHandler(async (req, res) => {
  const { id: testId } = req.params;
  const { sectionIndex = 0, subSectionIndex = -1 } = req.body;

  const test = await Test.findById(testId);
  if (!test) {
    return res.status(404).json({ ok: false, message: "Test not found" });
  }

  const totalExisting = await Question.countDocuments({
    testId,
    sectionIndex,
    subSectionIndex,
    deleted: { $ne: true }
  });

  const {
    text,
    options,
    correctIndex,
    difficulty,
    marks,
    negativeMarks,
    subjectId,
    topic,
    solution
  } = req.body;

  if (!text || !options || options.length < 4) {
    return res.status(400).json({
      ok: false,
      message: "Question text and at least 4 options are required"
    });
  }

  const doc = await Question.create({
    testId,
    categoryId: test.categoryId,
    subjectId: subjectId || undefined,
    topic,
    sectionIndex,
    subSectionIndex,
    questionNumber: totalExisting + 1,
    questionType: "MCQ_SINGLE",
    text,
    options,
    correctIndex,
    difficulty: normalizeDifficulty(difficulty),
    marks,
    negativeMarks,
    solution
  });

  res.json({ ok: true, data: doc });
});

// List questions for a test (optionally by section)
export const listQuestionsForTest = asyncHandler(async (req, res) => {
  const { id: testId } = req.params;
  const { sectionIndex, subSectionIndex } = req.query;

  const filter = { testId, deleted: { $ne: true } };
  if (sectionIndex !== undefined) filter.sectionIndex = Number(sectionIndex);
  if (subSectionIndex !== undefined)
    filter.subSectionIndex = Number(subSectionIndex);

  const data = await Question.find(filter)
    .sort({ sectionIndex: 1, questionNumber: 1 })
    .lean();

  res.json({ ok: true, data });
});

// Update a question
export const updateQuestion = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const data = await Question.findOneAndUpdate(
    { _id: id, deleted: { $ne: true } },
    req.body,
    { new: true }
  );
  if (!data) {
    return res.status(404).json({ ok: false, message: "Question not found" });
  }
  res.json({ ok: true, data });
});

// Duplicate a question
export const duplicateQuestion = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const src = await Question.findOne({ _id: id, deleted: { $ne: true } });
  if (!src) {
    return res.status(404).json({ ok: false, message: "Question not found" });
  }

  const count = await Question.countDocuments({
    testId: src.testId,
    sectionIndex: src.sectionIndex,
    subSectionIndex: src.subSectionIndex,
    deleted: { $ne: true }
  });

  const clone = src.toObject();
  delete clone._id;
  clone.questionNumber = count + 1;

  const data = await Question.create(clone);
  res.json({ ok: true, data });
});

// Bulk upload from DOCX (MCQ only)
export const bulkUploadQuestions = asyncHandler(async (req, res) => {
  const { id: testId } = req.params;
  const { sectionIndex = 0, subSectionIndex = -1 } = req.query;

  if (!req.file) {
    return res
      .status(400)
      .json({ ok: false, message: "No file uploaded (expected DOCX)" });
  }

  const test = await Test.findById(testId);
  if (!test) {
    return res.status(404).json({ ok: false, message: "Test not found" });
  }

  const { buffer } = req.file;

  const result = await mammoth.extractRawText({ buffer });
  const text = result.value || "";
  if (!text.trim()) {
    return res
      .status(400)
      .json({ ok: false, message: "Uploaded DOCX appears to be empty" });
  }

  let parsedQuestions;
  try {
    parsedQuestions = parseMcqBulkText(text);
  } catch (err) {
    return res.status(400).json({
      ok: false,
      message: err.message || "Error while parsing DOCX"
    });
  }

  const existingCount = await Question.countDocuments({
    testId,
    sectionIndex: Number(sectionIndex),
    subSectionIndex: Number(subSectionIndex),
    deleted: { $ne: true }
  });

  const docs = [];
  let qNum = existingCount + 1;

  for (const q of parsedQuestions) {
    docs.push({
      testId,
      categoryId: test.categoryId,
      subjectId: undefined, // can be mapped later from name if needed
      topic: q.topic,
      sectionIndex: Number(sectionIndex),
      subSectionIndex: Number(subSectionIndex),
      questionNumber: qNum++,
      questionType: "MCQ_SINGLE",
      text: q.text,
      options: q.options,
      correctIndex: q.correctIndex,
      solution: q.solution,
      difficulty: q.difficulty,
      marks: q.marks,
      negativeMarks: q.negativeMarks
    });
  }

  const inserted = await Question.insertMany(docs);

  res.json({
    ok: true,
    inserted: inserted.length
  });
});
