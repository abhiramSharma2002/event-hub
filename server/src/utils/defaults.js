// This file defines the default sections and form fields for an event platform.
// about:    { text, highlights: [string] }
// schedule: { items: [{ time, title, description }] }
// speakers: { items: [{ name, role, bio, image }] }
// sponsors: { items: [{ name, logo, link }] }
// venue:    { text, mapLink }
// faqs:     { items: [{ question, answer }] }
// contact:  { text }
export const defaultSections = () => [
  { type: "about", title: "About the Event", enabled: true, content: { text: "", highlights: [] } },
  { type: "schedule", title: "Event Schedule", enabled: true, content: { items: [] } },
  { type: "speakers", title: "Speakers / Guests", enabled: false, content: { items: [] } },
  { type: "sponsors", title: "Sponsors", enabled: false, content: { items: [] } },
  { type: "venue", title: "Venue Details", enabled: true, content: { text: "", mapLink: "" } },
  { type: "faqs", title: "FAQs", enabled: false, content: { items: [] } },
  { type: "contact", title: "Contact Information", enabled: true, content: { text: "" } },
];

export const defaultFormFields = () => [
  { key: "fullName", label: "Full Name", type: "text", required: true },
  { key: "email", label: "Email", type: "email", required: true },
  { key: "phone", label: "Phone", type: "phone", required: false },
];

// These fields cannot be modified by the user after registration
export const LOCKED_FIELD_KEYS = ["fullName", "email"];