import { z } from "zod";

export const signupSchema = z.object({
  name: z.string().trim().min(2, "Organization name is required"),
  email: z.string().trim().email("Invalid email"),
  phone: z.string().trim().regex(/^[0-9+\-\s]{10,15}$/, "Invalid phone number"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  description: z.string().trim().max(500).optional().default(""),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Invalid email"),
  password: z.string().min(1, "Password is required"),
});