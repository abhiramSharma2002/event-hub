import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { ownEvent } from "../middleware/ownEvent.js";
import { validate } from "../middleware/validate.js";
import * as ctrl from "../controllers/event.controller.js";
import { getStats } from "../controllers/participant.controller.js";
import ticketRoutes from "./ticket.routes.js";
import participantRoutes from "./participant.routes.js";
import {
  eventSchema, landingSchema, formSchema, statusSchema, regSettingsSchema,
} from "../validators/event.schema.js";

const router = Router();
router.use(requireAuth);

router.get("/", ctrl.listEvents);
router.post("/", validate(eventSchema), ctrl.createEvent);

router.use("/:eventId", ownEvent); 

router.get("/:eventId", ctrl.getEvent);
router.put("/:eventId", validate(eventSchema), ctrl.updateEvent);
router.delete("/:eventId", ctrl.deleteEvent);
router.put("/:eventId/landing", validate(landingSchema), ctrl.updateLanding);
router.put("/:eventId/form", validate(formSchema), ctrl.updateForm);
router.patch("/:eventId/status", validate(statusSchema), ctrl.changeStatus);
router.patch(
  "/:eventId/registration-settings",
  validate(regSettingsSchema),
  ctrl.updateRegistrationSettings
);
router.get("/:eventId/stats", getStats);

router.use("/:eventId/tickets", ticketRoutes);
router.use("/:eventId/registrations", participantRoutes);

export default router;