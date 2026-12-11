import { z } from "zod";

const dateStr = z.string().refine((v) => !Number.isNaN(Date.parse(v)), "Invalid date");
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use HH:MM format");
const color = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a hex color like #4f46e5");

export const eventSchema = z
  .object({
    name: z.string().trim().min(3, "Event name is required"),
    description: z.string().trim().min(10, "Description is too short"),
    category: z.string().trim().min(1, "Category is required"),
    date: dateStr,
    startTime: time,
    endTime: time,
    mode: z.enum(["online", "offline"]),
    venue: z.string().trim().max(200).optional(),
    onlineLink: z.string().trim().max(300).optional(),
    organizerName: z.string().trim().min(1, "Organizer name is required"),
    contactEmail: z.string().trim().email("Invalid contact email"),
    contactPhone: z.string().trim().regex(/^[0-9+\-\s]{10,15}$/, "Invalid contact phone"),
    banner: z.string().max(300).optional(),
    logo: z.string().max(300).optional(),
  })
  .refine((d) => d.endTime > d.startTime, {
    message: "End time must be after start time",
    path: ["endTime"],
  })
  .refine((d) => d.mode === "online" || !!d.venue, {
    message: "Venue is required for offline events",
    path: ["venue"],
  });

const sectionSchema = z.object({
  type: z.enum(["about", "schedule", "speakers", "sponsors", "venue", "faqs", "contact"]),
  title: z.string().trim().max(100).default(""),
  enabled: z.boolean().default(true),
  content: z.record(z.string(), z.any()).default({}),
});

export const landingSchema = z.object({
  heroHeading: z.string().trim().max(120).optional(),
  heroSubheading: z.string().trim().max(250).optional(),
  theme: z
    .object({
      primaryColor: color,
      backgroundColor: color,
      font: z.enum(["Inter", "Poppins", "Merriweather", "Roboto Mono"]),
    })
    .optional(),
  sections: z.array(sectionSchema).max(20).optional(), // array ka order hi section ka order hai
});

const fieldSchema = z.object({
  key: z.string().trim().regex(/^[a-zA-Z][a-zA-Z0-9_]*$/, "Invalid field key"),
  label: z.string().trim().min(1, "Field label is required").max(100),
  type: z.enum(["text", "textarea", "email", "phone", "number", "dropdown", "radio", "checkbox", "date"]),
  required: z.boolean().default(false),
  options: z.array(z.string().trim().min(1)).default([]),
  minLength: z.number().int().min(0).optional(),
  maxLength: z.number().int().min(1).optional(),
  min: z.number().optional(),
  max: z.number().optional(),
});

export const formSchema = z
  .object({ formFields: z.array(fieldSchema).min(2).max(30) })
  .refine((d) => new Set(d.formFields.map((f) => f.key)).size === d.formFields.length, {
    message: "Field keys must be unique",
    path: ["formFields"],
  })
  .refine(
    (d) =>
      d.formFields.some((f) => f.key === "fullName") &&
      d.formFields.some((f) => f.key === "email" && f.type === "email"),
    { message: "Full Name and Email fields are required", path: ["formFields"] }
  )
  .refine(
    (d) =>
      d.formFields.every(
        (f) => !["dropdown", "radio", "checkbox"].includes(f.type) || f.options.length > 0
      ),
    { message: "Dropdown, radio and checkbox fields need at least one option", path: ["formFields"] }
  );

export const statusSchema = z.object({
  status: z.enum(["published", "unpublished", "cancelled"]),
});

export const regSettingsSchema = z
  .object({
    registrationOpen: z.boolean().optional(),
    maxRegistrations: z.number().int().min(1).nullable().optional(),
    regStart: dateStr.nullable().optional(),
    regEnd: dateStr.nullable().optional(),
  })
  .refine(
    (d) => !d.regStart || !d.regEnd || Date.parse(d.regStart) < Date.parse(d.regEnd),
    { message: "Registration end must be after start", path: ["regEnd"] }
  );