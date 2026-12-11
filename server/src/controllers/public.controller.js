import { getPublicEvent } from "../services/event.service.js";
import { registerParticipant, getConfirmation } from "../services/registration.service.js";

export const getEvent = async (req, res) =>
  res.json({ event: await getPublicEvent(req.params.slug) });

export const register = async (req, res) =>
  res.status(201).json({ registration: await registerParticipant(req.params.slug, req.body) });

export const confirmation = async (req, res) =>
  res.json({ registration: await getConfirmation(req.params.registrationId) });