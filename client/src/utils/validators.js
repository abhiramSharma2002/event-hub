export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v || "");
export const isPhone = (v) => /^[0-9+\-\s]{10,15}$/.test(v || "");
export const isUrl = (v) => {
  try {
    return ["http:", "https:"].includes(new URL(v).protocol);
  } catch {
    return false;
  }
};

export function validateEvent(v) {
  const e = {};
  if (v.name.trim().length < 3) e.name = "Event name must be at least 3 characters";
  if (!v.category) e.category = "Select a category";
  if (v.description.trim().length < 10) e.description = "Description must be at least 10 characters";
  if (!v.date) e.date = "Date is required";
  if (!v.startTime) e.startTime = "Start time is required";
  if (!v.endTime) e.endTime = "End time is required";
  else if (v.startTime && v.endTime <= v.startTime) e.endTime = "End time must be after start time";
  if (v.mode === "offline" && !v.venue.trim()) e.venue = "Venue is required for offline events";
  if (v.mode === "online" && v.onlineLink.trim() && !isUrl(v.onlineLink.trim()))
    e.onlineLink = "Enter a valid link (https://...)";
  if (!v.organizerName.trim()) e.organizerName = "Organizer name is required";
  if (!isEmail(v.contactEmail.trim())) e.contactEmail = "Enter a valid contact email";
  if (!isPhone(v.contactPhone.trim())) e.contactPhone = "Enter a valid phone number (10-15 digits)";
  return e;
}

export function validateRegistration(fields, answers, ticketId) {
  const errors = {};
  if (!ticketId) errors.ticketCategoryId = "Please select a ticket category";

  for (const f of fields) {
    let v = answers[f.key];
    if (typeof v === "string") v = v.trim();
    const empty = v === undefined || v === "" || (Array.isArray(v) && v.length === 0);

    if (empty) {
      if (f.required) errors[f.key] = `${f.label} is required`;
      continue;
    }
    if (f.type === "email" && !isEmail(v)) errors[f.key] = "Enter a valid email address";
    else if (f.type === "phone" && !isPhone(v)) errors[f.key] = "Enter a valid phone number";
    else if (f.type === "number") {
      const n = Number(v);
      if (Number.isNaN(n)) errors[f.key] = `${f.label} must be a number`;
      else if (f.min != null && n < f.min) errors[f.key] = `${f.label} must be at least ${f.min}`;
      else if (f.max != null && n > f.max) errors[f.key] = `${f.label} must be at most ${f.max}`;
    } else if (f.type === "text" || f.type === "textarea") {
      if (f.minLength && v.length < f.minLength)
        errors[f.key] = `${f.label} must be at least ${f.minLength} characters`;
      else if (f.maxLength && v.length > f.maxLength)
        errors[f.key] = `${f.label} must be at most ${f.maxLength} characters`;
    }
  }
  return errors;
}