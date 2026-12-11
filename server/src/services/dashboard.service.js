import Event from "../models/Event.js";
import Registration from "../models/Registration.js";

export const getDashboard = async (orgId) => {
  const events = await Event.find({ orgId })
    .select("name slug date startTime status registrationCount banner")
    .lean();

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const isUpcoming = (e) => e.date >= today;

  const upcomingEvents = events.filter(isUpcoming).sort((a, b) => a.date - b.date);
  const pastEvents = events.filter((e) => !isUpcoming(e)).sort((a, b) => b.date - a.date);

  const recentRegistrations = await Registration.find({ eventId: { $in: events.map((e) => e._id) } })
    .sort({ createdAt: -1 })
    .limit(10)
    .populate("eventId", "name slug")
    .populate("ticketCategoryId", "name")
    .lean();

  return {
    totalEvents: events.length,
   
    activeEvents: events.filter((e) => e.status === "published" && isUpcoming(e)).length,
    totalRegistrations: events.reduce((sum, e) => sum + e.registrationCount, 0),
    upcomingEvents,
    pastEvents,
    recentRegistrations,
  };
};