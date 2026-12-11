import { stringify } from "csv-stringify/sync";
import Registration from "../models/Registration.js";
import TicketCategory from "../models/TicketCategory.js";
import { ApiError } from "../utils/ApiError.js";
import { assertObjectId } from "../utils/assertObjectId.js";
import { escapeRegex } from "../utils/escapeRegex.js";
import mongoose from "mongoose";

const validDate = (v) => v && !Number.isNaN(Date.parse(v));

const buildFilter = (eventId, { search, ticket, from, to }) => {
  const filter = { eventId };

  if (search?.trim()) {
    const rx = new RegExp(escapeRegex(search.trim()), "i");
    filter.$or = [{ name: rx }, { email: rx }, { phone: rx }];
  }
  if (ticket && mongoose.isObjectIdOrHexString(ticket)) filter.ticketCategoryId = ticket;

  if (validDate(from) || validDate(to)) {
    filter.createdAt = {};
    if (validDate(from)) filter.createdAt.$gte = new Date(from);
    if (validDate(to)) {
      const end = new Date(to);
      end.setUTCHours(23, 59, 59, 999); 
      filter.createdAt.$lte = end;
    }
  }
  return filter;
};

export const listParticipants = async (event, query) => {
  const page = Math.max(parseInt(query.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit) || 10, 1), 100);
  const filter = buildFilter(event._id, query);

  const [items, total] = await Promise.all([
    Registration.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("ticketCategoryId", "name")
      .lean(),
    Registration.countDocuments(filter),
  ]);
  return { items, total, page, pages: Math.ceil(total / limit) };
};

export const getParticipant = async (event, participantId) => {
  assertObjectId(participantId, "Participant not found");
  const reg = await Registration.findOne({ _id: participantId, eventId: event._id })
    .populate("ticketCategoryId", "name")
    .lean();
  if (!reg) throw new ApiError(404, "Participant not found");
  return reg;
};


const safe = (v) =>
  typeof v === "string" && /^[=+\-@]/.test(v) && !/^[+-]?[\d\s-]+$/.test(v) ? `'${v}` : v;

export const exportCsv = async (event, query) => {
  const regs = await Registration.find(buildFilter(event._id, query))
    .sort({ createdAt: -1 })
    .populate("ticketCategoryId", "name")
    .lean();

  const header = ["Registration ID", "Ticket", "Registered At", ...event.formFields.map((f) => f.label)];
  const rows = regs.map((r) => [
    r.registrationId,
    r.ticketCategoryId?.name ?? "",
    r.createdAt.toISOString(),
    ...event.formFields.map((f) => {
      const v = r.answers?.[f.key];
      return safe(Array.isArray(v) ? v.join("; ") : v ?? "");
    }),
  ]);
  return stringify([header, ...rows]);
};

export const getStats = async (event) => {
  const tickets = await TicketCategory.find({ eventId: event._id }).lean();
  return {
    totalRegistrations: event.registrationCount,
    maxRegistrations: event.maxRegistrations,
    seatsRemaining:
      event.maxRegistrations == null
        ? null
        : Math.max(event.maxRegistrations - event.registrationCount, 0),
    categories: tickets.map((t) => ({
      _id: t._id,
      name: t.name,
      quantity: t.quantity,
      registered: t.sold,
      remaining: t.quantity - t.sold,
    })),
  };
};