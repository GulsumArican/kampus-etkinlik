import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/user-model.js";

const GIRIS_HATASI = "Invalid email or password";

function hata(res, status, message) {
  return res.status(status).json({ error: { message } });
}

// POST /auth/register
export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body ?? {};
    if (!name || !email || !password) {
      return hata(res, 400, "name, email and password are required");
    }
    if (typeof name !== "string" || typeof email !== "string" || typeof password !== "string") {
      return hata(res, 400, "name, email and password must be text");
    }
    if (password.length < 6) {
      return hata(res, 400, "Password must be at least 6 characters");
    }
    const temizEmail = email.trim().toLowerCase();
    const varMi = await User.findOne({ email: temizEmail });
    if (varMi) {
      return hata(res, 409, "Email already registered");
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email: temizEmail, passwordHash });
    res.status(201).json(user);
  } catch (err) {
    if (err.code === 11000) return hata(res, 409, "Email already registered");
    if (err.name === "ValidationError") return hata(res, 400, err.message);
    next(err);
  }
}

// POST /auth/login
export async function login(req, res, next) {
  try {
    const { email, password } = req.body ?? {};
    if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
      return hata(res, 400, "email and password are required");
    }
    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) {
      return hata(res, 401, GIRIS_HATASI);
    }
    const dogruMu = await bcrypt.compare(password, user.passwordHash);
    if (!dogruMu) {
      return hata(res, 401, GIRIS_HATASI);
    }
    const token = jwt.sign(
      { sub: user._id.toString() },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "1h" }
    );
    res.json({ token, user });
  } catch (err) {
    next(err);
  }
}

// GET /auth/me (önce auth middleware çalışır)
export async function me(req, res, next) {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return hata(res, 401, "User not found");
    }
    res.json(user);
  } catch (err) {
    next(err);
  }
}