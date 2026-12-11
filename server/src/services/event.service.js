import Event from "../models/Event.js";
import TicketCategory from "../models/TicketCategory.js";
import Registration from "../models/Registration.js";
import { ApiError } from "../utils/ApiError.js";
import { generateUniqueSlug } from "../utils/slug.js";
import { defaultSections, defaultFormFields, LOCKED_FIELD_KEYS } from "../utils/defaults.js";
import { getRegistrationState } from "../utils/registrationState.js";

export const createEvent = async (org, data) => {
  const slug = await generateUniqueSlug(data.name);
  const event = await Event.create({
    ...data,
    orgId: org._id,
    slug,
    heroHeading: data.name,
    sections: defaultSections(),
    formFields: defaultFormFields(),
  });
  await TicketCategory.create({ eventId: event._id, name: "General", quantity: 100 });
  return event;
};

export const listEvents = (orgId) =>
  Event.find({ orgId })
    .select("-sections -formFields")
    .sort({ date: -1 })
    .lean();

export const getEventDetail = async (event) => {
  const ticketCategories = await TicketCategory.find({ eventId: event._id }).lean();
  return { ...event.toObject(), ticketCategories };
};

const apply = async (event, data) => {
  event.set(data);
  return event.save();
};

export const updateEvent = (event, data) => apply(event, data);
export const updateLanding = (event, data) => apply(event, data);

export const updateForm = (event, { formFields }) =>
  apply(event, {
    formFields: formFields.map((f) =>
      LOCKED_FIELD_KEYS.includes(f.key) ? { ...f, required: true } : f
    ),
  });

export const updateRegistrationSettings = async (event, data) => {
  if (data.maxRegistrations != null && data.maxRegistrations < event.registrationCount) {
    throw new ApiError(400, `Limit cannot be below current registrations (${event.registrationCount})`);
  }
  return apply(event, data);
};

export const changeStatus = async (event, status) => {
  if (status === "published") {
    const count = await TicketCategory.countDocuments({ eventId: event._id });
    if (count === 0) throw new ApiError(400, "Add at least one ticket category before publishing");
  }
  return apply(event, { status });
};

export const deleteEvent = async (event) => {
  await Registration.deleteMany({ eventId: event._id });
  await TicketCategory.deleteMany({ eventId: event._id });
  await event.deleteOne();
};

export const getPublicEvent = async (slug) => {
  const event = await Event.findOne({ slug, status: "published" }).lean();
  if (!event) throw new ApiError(404, "Event not found");

  const tickets = await TicketCategory.find({ eventId: event._id }).lean();
  const seatsRemaining =
    event.maxRegistrations == null
      ? null
      : Math.max(event.maxRegistrations - event.registrationCount, 0);

  const { orgId, registrationCount, __v, ...publicData } = event;
  return {
    ...publicData,
    sections: event.sections.filter((s) => s.enabled),
    seatsRemaining,
    registrationState: getRegistrationState(event, tickets),
    ticketCategories: tickets.map((t) => {
      const left = Math.max(t.quantity - t.sold, 0);
      return {
        _id: t._id,
        name: t.name,
        description: t.description,
        quantity: t.quantity,
        remaining: seatsRemaining == null ? left : Math.min(left, seatsRemaining),
      };
    }),
  };
};