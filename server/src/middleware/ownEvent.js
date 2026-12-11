import Event from "../models/Event.js";
import { ApiError } from "../utils/ApiError.js";
import { assertObjectId } from "../utils/assertObjectId.js";
import { logger } from "../utils/logger.js";

export const ownEvent = async (req, res, next) => {
  const { eventId } = req.params;
  logger.info("ownEvent", `eventId=${eventId} | org=${req.org?._id}`);

  assertObjectId(eventId, "Event not found");

  const byId = await Event.findById(eventId).select("orgId").lean();
  logger.info("ownEvent", byId ? `findById found, event.orgId=${byId.orgId}` : "findById: NOT FOUND");

  const event = await Event.findOne({ _id: eventId, orgId: req.org._id });
  if (!event) throw new ApiError(404, "Event not found");

  req.event = event;
  next();
};