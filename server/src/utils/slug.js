import slugify from "slugify";
import { customAlphabet } from "nanoid";
import Event from "../models/Event.js";

const suffix = customAlphabet("abcdefghijklmnopqrstuvwxyz0123456789", 4);

export const generateUniqueSlug = async (name) => {
  const base = slugify(name, { lower: true, strict: true }) || "event";
  let slug = base;
  while (await Event.exists({ slug })) slug = `${base}-${suffix()}`;
  return slug;
};