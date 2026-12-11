import mongoose from "mongoose";
import { ApiError } from "./ApiError.js";

export const assertObjectId = (id, message = "Not found") => {
  if (!mongoose.isObjectIdOrHexString(id)) throw new ApiError(404, message);
};