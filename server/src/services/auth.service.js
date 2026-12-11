import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Organization from "../models/Organization.js";
import { ApiError } from "../utils/ApiError.js";
import { logger } from "../utils/logger.js";

export const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

export const registerOrg = async (data, logo) => {
  const exists = await Organization.findOne({ email: data.email });
  if (exists) throw new ApiError(409, "Email already registered");
  const { password, ...rest } = data;
  const passwordHash = await bcrypt.hash(password, 10);
  const org = await Organization.create({ ...rest, passwordHash, logo });
  logger.info("auth", `Org registered: ${org.email}`);
  return org;
};

export const loginOrg = async (email, password) => {
  const org = await Organization.findOne({ email }).select("+passwordHash");
  const ok = org && (await bcrypt.compare(password, org.passwordHash));
  if (!ok) {
    logger.warn("auth", `Failed login for ${email}`);
    throw new ApiError(401, "Invalid email or password");
  }
  if (!org.isActive) throw new ApiError(403, "Account is deactivated");
  logger.info("auth", `Login: ${email}`);
  return org;
};