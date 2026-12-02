import mongoose from "mongoose";
import jwt from "jsonwebtoken";

function yetkisiz(res) {
  return res.status(401).json({ error: { message: "Unauthorized" } });
}

// Korumalı rotalardan önce çalışır: token geçerliyse req.user = { id }
export function auth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return yetkisiz(res);
  }
  const token = header.slice(7).trim();
  if (!token) {
    return yetkisiz(res);
  }
  try {
    // decode değil verify: imza ve süre kontrol edilir
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (!payload.sub || !mongoose.isValidObjectId(payload.sub)) {
      return yetkisiz(res);
    }
    req.user = { id: payload.sub };
    next();
  } catch {
    return yetkisiz(res);
  }
}

export default auth;