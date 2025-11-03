// backend/src/app.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import morgan from "morgan";

// Routes
import healthRouter from "./routes/health.routes.js";
import taxonomyRouter from "./routes/taxonomy.routes.js";
import authRouter from "./routes/auth.routes.js";
import seriesRouter from "./routes/series.routes.js";
import testRouter from "./routes/test.routes.js";
import questionsRouter from "./routes/questions.routes.js";

dotenv.config();

const app = express();

// ------------- Middlewares -------------
app.use(
  cors({
    origin: "*", // for dev; later restrict to your frontend domain
    credentials: true
  })
);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan("dev"));

// ------------- Routes -------------

// Health check
app.use("/api/health", healthRouter);

// Auth (owner/admin/student)
app.use("/api/auth", authRouter);

// Taxonomy: categories, subjects
app.use("/api/taxonomy", taxonomyRouter);

// Test Series (objective test series)
app.use("/api/series", seriesRouter);

// Tests (objective tests + questions + bulk upload)
app.use("/api/tests", testRouter);

// Question operations by question id (edit / duplicate, etc.)
app.use("/api/questions", questionsRouter);

// Root
app.get("/", (_req, res) => {
  res.json({ ok: true, message: "Saphala PrepEdge API Active 🚀" });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ ok: false, message: "Route not found" });
});

// Basic error handler
app.use((err, req, res, _next) => {
  console.error("Unhandled error:", err);
  res
    .status(err.statusCode || 500)
    .json({ ok: false, message: err.message || "Internal server error" });
});

export default app;
