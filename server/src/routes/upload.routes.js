import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";
import { uploadImage } from "../controllers/upload.controller.js";

const router = Router();
router.post("/", requireAuth, upload.single("image"), uploadImage);
export default router;