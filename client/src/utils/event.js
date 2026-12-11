export const EVENT_CATEGORIES = [
  "Conference", "Workshop", "Meetup", "Hackathon", "Webinar",
  "Cultural", "Sports", "Networking", "Other",
];

export const EMPTY_EVENT = {
  name: "", category: "", description: "", date: "", startTime: "", endTime: "",
  mode: "offline", venue: "", onlineLink: "",
  organizerName: "", contactEmail: "", contactPhone: "",
  banner: "", logo: "",
};


export const fromEvent = (ev) => ({
  ...Object.fromEntries(Object.keys(EMPTY_EVENT).map((k) => [k, ev[k] ?? EMPTY_EVENT[k]])),
  date: ev.date ? ev.date.slice(0, 10) : "",
});


export const toEventPayload = (ev, overrides = {}) => ({ ...fromEvent(ev), ...overrides });

export const publicUrl = (slug) => `${window.location.origin}/event/${slug}`;


export const toPreviewEvent = (event, overrides = {}) => ({
  ...event,
  seatsRemaining:
    event.maxRegistrations == null
      ? null
      : Math.max(event.maxRegistrations - event.registrationCount, 0),
  registrationState: "open",
  ticketCategories: (event.ticketCategories || []).map((t) => ({
    _id: t._id,
    name: t.name,
    description: t.description,
    quantity: t.quantity,
    remaining: Math.max(t.quantity - t.sold, 0),
  })),
  ...overrides,
});