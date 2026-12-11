import { registerOrg, loginOrg, signToken } from "../services/auth.service.js";

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
};
const maxAge = 7 * 24 * 60 * 60 * 1000;

export const signup = async (req, res) => {
  const logo = req.file ? `/uploads/${req.file.filename}` : undefined;
  const org = await registerOrg(req.body, logo);
  res.cookie("token", signToken(org._id), { ...cookieOptions, maxAge });
  res.status(201).json({ org });
};

export const login = async (req, res) => {
  const org = await loginOrg(req.body.email, req.body.password);
  res.cookie("token", signToken(org._id), { ...cookieOptions, maxAge });
  res.json({ org });
};

export const logout = (req, res) => {
  res.clearCookie("token", cookieOptions);
  res.json({ message: "Logged out" });
};

export const me = (req, res) => res.json({ org: req.org });