import { logger } from "../utils/logger.js";

export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body ?? {});

  if (!result.success) {
    const issues = result.error?.issues ?? [];
    const first = issues[0]?.message || "Invalid input";

    logger.warn(
      "validate",
      `${req.method} ${req.originalUrl} invalid body`,
      issues.map((i) => `${i.path.join(".")}: ${i.message}`)
    );

    return res.status(400).json({
      message: first,
      errors: issues.map((i) => ({ field: i.path.join("."), message: i.message })),
    });
  }

  req.body = result.data;
  next();
};