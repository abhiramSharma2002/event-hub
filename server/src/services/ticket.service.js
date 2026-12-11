import TicketCategory from "../models/TicketCategory.js";
import { ApiError } from "../utils/ApiError.js";
import { assertObjectId } from "../utils/assertObjectId.js";

export const createTicket = (event, data) =>
  TicketCategory.create({ ...data, eventId: event._id });

export const updateTicket = async (event, ticketId, data) => {
  assertObjectId(ticketId, "Ticket category not found");
  
  const updated = await TicketCategory.findOneAndUpdate(
    { _id: ticketId, eventId: event._id, sold: { $lte: data.quantity } },
    data,
    { new: true, runValidators: true }
  );
  if (!updated)
    throw new ApiError(400, "Ticket not found, or quantity is below registrations already made");
  return updated;
};

export const deleteTicket = async (event, ticketId) => {
  assertObjectId(ticketId, "Ticket category not found");
  const deleted = await TicketCategory.findOneAndDelete({
    _id: ticketId,
    eventId: event._id,
    sold: 0,
  });
  if (!deleted)
    throw new ApiError(400, "Ticket not found, or it already has registrations");
};