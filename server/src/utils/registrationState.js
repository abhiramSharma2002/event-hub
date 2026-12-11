export const getRegistrationState = (event, tickets = []) => {
  const now = new Date();
  if (event.status !== "published") return "unavailable";
  if (!event.registrationOpen || tickets.length === 0) return "closed";
  if (event.regStart && now < event.regStart) return "not_started";
  if (event.regEnd && now > event.regEnd) return "ended";

  const ticketsSoldOut = tickets.every((t) => t.sold >= t.quantity);
  const eventFull =
    event.maxRegistrations != null && event.registrationCount >= event.maxRegistrations;
  return ticketsSoldOut || eventFull ? "sold_out" : "open";
};