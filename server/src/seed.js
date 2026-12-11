import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import Organization from "./models/Organization.js";
import Event from "./models/Event.js";
import { registerOrg } from "./services/auth.service.js";
import * as eventService from "./services/event.service.js";
import { createTicket } from "./services/ticket.service.js";

const EMAIL = "demo@example.com";

await connectDB();

const old = await Organization.findOne({ email: EMAIL });
if (old) {
  for (const e of await Event.find({ orgId: old._id })) await eventService.deleteEvent(e);
  await old.deleteOne();
}

const org = await registerOrg({
  name: "Demo Organization",
  email: EMAIL,
  phone: "9876543210",
  password: "Demo@123",
  description: "Demo account for reviewers",
});

const event = await eventService.createEvent(org, {
  name: "TechFest 2027",
  description: "Two days of talks, workshops and demos for students and professionals.",
  category: "Technology",
  date: "2027-02-20",
  startTime: "10:00",
  endTime: "17:00",
  mode: "offline",
  venue: "Main Auditorium, Ludhiana",
  organizerName: "Demo Organization",
  contactEmail: "contact@example.com",
  contactPhone: "9876543210",
});

await createTicket(event, { name: "Student Pass", description: "Valid college ID required", quantity: 50 });
await createTicket(event, { name: "VIP", description: "Front row + lunch", quantity: 10 });

await eventService.updateLanding(event, {
  heroSubheading: "Talks. Workshops. Demos.",
  sections: [
    { type: "about", title: "About the Event", enabled: true,
      content: { text: "TechFest brings together builders and learners.", highlights: ["20+ speakers", "10 workshops"] } },
    { type: "schedule", title: "Event Schedule", enabled: true,
      content: { items: [{ time: "10:00", title: "Opening keynote", description: "" }] } },
    { type: "venue", title: "Venue Details", enabled: true, content: { text: "Main Auditorium, Ludhiana", mapLink: "" } },
    { type: "contact", title: "Contact Information", enabled: true, content: { text: "contact@example.com" } },
  ],
});
await eventService.changeStatus(event, "published");

console.log(`Seeded. Login: ${EMAIL} / Demo@123 | Public URL: /event/${event.slug}`);
await mongoose.disconnect();