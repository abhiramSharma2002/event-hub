import multer from "multer";
import path from "path";
import { nanoid } from "nanoid";
import { ApiError } from "../utils/ApiError.js";

const storage = multer.diskStorage({
  destination: "uploads",
  filename: (req, file, cb) => cb(null, nanoid(10) + path.extname(file.originalname)),
});

const fileFilter = (req, file, cb) =>
  file.mimetype.startsWith("image/")
    ? cb(null, true)
    : cb(new ApiError(400, "Only image files are allowed"));

export const upload = multer({ storage, fileFilter, limits: { fileSize: 2 * 1024 * 1024 } });