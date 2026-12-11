import * as svc from "../services/event.service.js";

export const listEvents = async (req, res) =>
  res.json({ events: await svc.listEvents(req.org._id) });

export const createEvent = async (req, res) =>
  res.status(201).json({ event: await svc.createEvent(req.org, req.body) });

export const getEvent = async (req, res) =>
  res.json({ event: await svc.getEventDetail(req.event) });

export const updateEvent = async (req, res) =>
  res.json({ event: await svc.updateEvent(req.event, req.body) });

export const deleteEvent = async (req, res) => {
  await svc.deleteEvent(req.event);
  res.json({ message: "Event deleted" });
};

export const updateLanding = async (req, res) =>
  res.json({ event: await svc.updateLanding(req.event, req.body) });

export const updateForm = async (req, res) =>
  res.json({ event: await svc.updateForm(req.event, req.body) });

export const changeStatus = async (req, res) =>
  res.json({ event: await svc.changeStatus(req.event, req.body.status) });

export const updateRegistrationSettings = async (req, res) =>
  res.json({ event: await svc.updateRegistrationSettings(req.event, req.body) });