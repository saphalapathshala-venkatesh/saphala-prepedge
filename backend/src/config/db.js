import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

export async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error("MONGO_URI missing in .env");

  mongoose.set("strictQuery", true);

  try {
    await mongoose.connect(uri, { autoIndex: true });
    console.log("✅ Mongo connected");
  } catch (e) {
    console.error("❌ Mongo connect error:", e?.message);
    process.exit(1);
  }
}
