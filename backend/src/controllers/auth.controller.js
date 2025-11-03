import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { asyncHandler } from "../utils/asyncHandler.js";
import { User } from "../models/User.model.js";

const sign = (user) =>
  jwt.sign({ id: user._id, role: user.role, name: user.name, email: user.email }, process.env.JWT_SECRET, {
    expiresIn: "7d"
  });

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, role = "owner" } = req.body;
  if (!name || !email || !password) return res.status(400).json({ ok: false, message: "Missing fields" });

  const exists = await User.findOne({ email });
  if (exists) return res.status(409).json({ ok: false, message: "Email already registered" });

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, passwordHash, role });
  const token = sign(user);
  res.json({ ok: true, token, user: { id: user._id, name, email, role: user.role } });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ ok: false, message: "Invalid credentials" });
  const ok = await user.comparePassword(password);
  if (!ok) return res.status(401).json({ ok: false, message: "Invalid credentials" });

  const token = sign(user);
  res.json({ ok: true, token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
});

export const me = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id).select("-passwordHash");
  res.json({ ok: true, user });
});
