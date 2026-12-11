
import Event from "../models/Event.js";
import TicketCategory from "../models/TicketCategory.js";
import Registration from "../models/Registration.js";
import { ApiError } from "../utils/ApiError.js";
import { validateAnswers } from "../utils/validateAnswers.js";
import { generateRegistrationId } from "../utils/registrationId.js";
import { getRegistrationState } from "../utils/registrationState.js";
import { sendConfirmationEmail } from "./email.service.js";
import { logger } from "../utils/logger.js";

const MESSAGES = {
  closed: "Registrations are closed for this event",
  not_started: "Registrations have not started yet",
  ended: "The registration period has ended",
  sold_out: "This event is sold out",
};

export const registerParticipant = async (slug, { ticketCategoryId, answers }) => {
  const event = await Event.findOne({ slug, status: "published" });
  if (!event) throw new ApiError(404, "Event not found");

  const tickets = await TicketCategory.find({ eventId: event._id });
  const state = getRegistrationState(event, tickets);


  logger.info("register", `[${slug}] state=${state}`);

  if (state !== "open") throw new ApiError(409, MESSAGES[state]);

  const ticket = tickets.find((t) => String(t._id) === ticketCategoryId);
  if (!ticket) throw new ApiError(400, "Invalid ticket category");

  const { errors, cleaned } = validateAnswers(event.formFields, answers);

  if (Object.keys(errors).length) {
    throw new ApiError(
      400,
      Object.values(errors)[0],
      Object.entries(errors).map(([field, message]) => ({ field, message }))
    );
  }

  const reservedTicket = await TicketCategory.findOneAndUpdate(
    {
      _id: ticket._id,
      $expr: { $lt: ["$sold", "$quantity"] },
    },
    { $inc: { sold: 1 } }
  );


  if (!reservedTicket) {
    logger.warn("register", `[${slug}] ticket "${ticket.name}" sold out`);
    throw new ApiError(409, "This ticket category is sold out");
  }

  const reservedEvent = await Event.findOneAndUpdate(
    {
      _id: event._id,
      $expr: {
        $or: [
          { $eq: ["$maxRegistrations", null] },
          { $lt: ["$registrationCount", "$maxRegistrations"] },
        ],
      },
    },
    { $inc: { registrationCount: 1 } }
  );

  if (!reservedEvent) {
    
    logger.warn("register", `[${slug}] event full, rolled back ticket seat`);

    await TicketCategory.updateOne(
      { _id: ticket._id },
      { $inc: { sold: -1 } }
    );

    throw new ApiError(409, "This event is full");
  }

  const phoneField = event.formFields.find((f) => f.type === "phone");

  let registration;

  try {
    registration = await Registration.create({
      registrationId: generateRegistrationId(),
      eventId: event._id,
      ticketCategoryId: ticket._id,
      name: cleaned.fullName,
      email: cleaned.email,
      phone: phoneField ? cleaned[phoneField.key] ?? "" : "",
      answers: cleaned,
    });
  } catch (err) {
    await TicketCategory.updateOne(
      { _id: ticket._id },
      { $inc: { sold: -1 } }
    );

    await Event.updateOne(
      { _id: event._id },
      { $inc: { registrationCount: -1 } }
    );

    
    logger.error(
      "register",
      `[${slug}] save failed, seats rolled back`,
      err.message
    );

    if (err.code === 11000 && err.keyPattern?.email) {
      throw new ApiError(409, "This email is already registered for this event");
    }

    throw err;
  }

  
  logger.info(
    "register",
    `[${slug}] ${registration.registrationId} → ${registration.email} (${ticket.name})`
  );

  sendConfirmationEmail({
    to: registration.email,
    name: registration.name,
    event,
    registrationId: registration.registrationId,
    ticketName: ticket.name,
  }).catch((e) => console.error("Email failed:", e.message));

  return {
    registrationId: registration.registrationId,
    name: registration.name,
    email: registration.email,
    ticketName: ticket.name,
    event: {
      name: event.name,
      slug: event.slug,
      date: event.date,
      startTime: event.startTime,
      endTime: event.endTime,
      mode: event.mode,
      venue: event.venue,
    },
  };
};

export const getConfirmation = async (registrationId) => {
  const reg = await Registration.findOne({
    registrationId: registrationId.trim(),
  })
    .populate("ticketCategoryId", "name")
    .populate("eventId", "name slug date startTime endTime mode venue")
    .lean();

  if (!reg) throw new ApiError(404, "Registration not found");

  return {
    registrationId: reg.registrationId,
    name: reg.name,
    email: reg.email,
    ticketName: reg.ticketCategoryId?.name,
    event: reg.eventId,
  };
};
