import { Router } from "express";
import rateLimit from "express-rate-limit";
import { signup, login, logout, me } from "../controllers/auth.controller.js";
import { validate } from "../middleware/validate.js";
import { upload } from "../middleware/upload.js";
import { requireAuth } from "../middleware/auth.js";
import { signupSchema, loginSchema } from "../validators/auth.schema.js";

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { message: "Too many attempts, try again later" },
});

router.post("/signup", upload.single("logo"), validate(signupSchema), signup);
router.post("/login", loginLimiter, validate(loginSchema), login);
router.post("/logout", logout);
router.get("/me", requireAuth, me);

export default router;