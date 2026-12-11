import * as svc from "../services/participant.service.js";

export const listParticipants = async (req, res) =>
  res.json(await svc.listParticipants(req.event, req.query));

export const getParticipant = async (req, res) =>
  res.json({ participant: await svc.getParticipant(req.event, req.params.participantId) });

export const getStats = async (req, res) => res.json(await svc.getStats(req.event));

export const exportCsv = async (req, res) => {
  const csv = await svc.exportCsv(req.event, req.query);
  res.attachment(`${req.event.slug}-participants.csv`);
  res.send("\uFEFF" + csv); 
};