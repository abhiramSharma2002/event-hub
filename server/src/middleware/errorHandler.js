import { logger } from "../utils/logger.js";

export const errorHandler = (err, req, res, next) => {
  const where = `${req.method} ${req.originalUrl}`;

  if (err.code === "LIMIT_FILE_SIZE") {
    logger.warn("http", `${where} → 400 file too large`);
    return res.status(400).json({ message: "Image must be under 2MB" });
  }
  if (err.status) logger.warn("http", `${where} → ${err.status} ${err.message}`, err.errors);
  else logger.error("http", `${where} → 500`, err);

  res.status(err.status || 500).json({
    message: err.status ? err.message : "Server error",
    errors: err.errors,
  });
};