import { Router } from "express";
import { listParticipants, getParticipant, exportCsv } from "../controllers/participant.controller.js";

const router = Router({ mergeParams: true });

router.get("/export", exportCsv); 
router.get("/", listParticipants);
router.get("/:participantId", getParticipant);

export default router;