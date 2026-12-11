import "dotenv/config";
import app from "./app.js";
import { connectDB } from "./config/db.js";
import { logger } from "./utils/logger.js";

const required = ["MONGO_URI", "JWT_SECRET", "CLIENT_URL"];
const missing = required.filter((k) => !process.env[k]);
if (missing.length) {
  logger.error("env", `Missing in .env: ${missing.join(", ")}`);
  process.exit(1);
}
if (!process.env.SMTP_HOST || !process.env.SMTP_USER) {
  logger.warn("env", "SMTP not configured, confirmation emails will be skipped");
}

await connectDB();
app.listen(process.env.PORT, () =>
  logger.info("server", `Running on http://localhost:${process.env.PORT}`)
);