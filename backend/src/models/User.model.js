import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const PassportPhotoSchema = new mongoose.Schema(
  {
    originalUrl: String,
    thumb96x128: String,
    thumb192x256: String,
    thumb300x400: String,
    sizeBytes: Number,
    width: Number,
    height: Number,
    uploadedAt: Date
  },
  { _id: false }
);

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    phone: { type: String },
    role: { type: String, enum: ["owner", "admin", "vendor", "student"], default: "student" },
    passwordHash: { type: String, required: true },
    passportPhoto: PassportPhotoSchema,
    timezone: { type: String, default: "Asia/Kolkata" }
  },
  { timestamps: true }
);

UserSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.passwordHash);
};

export const User = mongoose.model("User", UserSchema);
