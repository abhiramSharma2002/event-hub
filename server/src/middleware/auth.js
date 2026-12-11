import jwt from "jsonwebtoken";
import Organization from "../models/Organization.js";
import { ApiError } from "../utils/ApiError.js";

export const requireAuth = async (req, res, next) => {
  const token = req.cookies.token;
  if (!token) return next(new ApiError(401, "Not logged in"));
  try {
    const { id } = jwt.verify(token, process.env.JWT_SECRET);
    const org = await Organization.findById(id);
    if (!org || !org.isActive) return next(new ApiError(401, "Invalid session"));
    req.org = org;
    next();
  } catch {
    next(new ApiError(401, "Invalid or expired token"));
  }
};