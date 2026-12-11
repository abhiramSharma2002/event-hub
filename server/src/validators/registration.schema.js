import { z } from "zod";

export const registerSchema = z.object({
  ticketCategoryId: z.string().regex(/^[a-f\d]{24}$/i, "Select a ticket category"),
  answers: z.record(z.string(), z.any()).default({}),
});