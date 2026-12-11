import { Router } from "express";
import rateLimit from "express-rate-limit";
import { validate } from "../middleware/validate.js";
import { registerSchema } from "../validators/registration.schema.js";
import { getEvent, register, confirmation } from "../controllers/public.controller.js";

const router = Router();

const registerLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  message: { message: "Too many requests, try again later" },
});

router.get("/events/:slug", getEvent);
router.post("/events/:slug/register", registerLimiter, validate(registerSchema), register);
router.get("/registrations/:registrationId", confirmation);

export default router;