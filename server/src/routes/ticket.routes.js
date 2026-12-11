import { Router } from "express";
import { validate } from "../middleware/validate.js";
import { ticketSchema } from "../validators/ticket.schema.js";
import { createTicket, updateTicket, deleteTicket } from "../controllers/ticket.controller.js";

const router = Router({ mergeParams: true });

router.post("/", validate(ticketSchema), createTicket);
router.put("/:ticketId", validate(ticketSchema), updateTicket);
router.delete("/:ticketId", deleteTicket);

export default router;