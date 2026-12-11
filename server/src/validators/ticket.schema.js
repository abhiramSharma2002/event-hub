import { z } from "zod";

export const ticketSchema = z.object({
  name: z.string().trim().min(1, "Ticket name is required").max(50),
  description: z.string().trim().max(200).optional().default(""),
  quantity: z.number().int().min(1, "Quantity must be at least 1"),
});