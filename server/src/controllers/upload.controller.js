import { ApiError } from "../utils/ApiError.js";

export const uploadImage = (req, res) => {
  if (!req.file) throw new ApiError(400, "Image file is required");
  res.status(201).json({ url: `/uploads/${req.file.filename}` });
};