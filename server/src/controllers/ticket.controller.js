import * as svc from "../services/ticket.service.js";

export const createTicket = async (req, res) =>
  res.status(201).json({ ticket: await svc.createTicket(req.event, req.body) });

export const updateTicket = async (req, res) =>
  res.json({ ticket: await svc.updateTicket(req.event, req.params.ticketId, req.body) });

export const deleteTicket = async (req, res) => {
  await svc.deleteTicket(req.event, req.params.ticketId);
  res.json({ message: "Ticket category deleted" });
};