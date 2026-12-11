
import nodemailer from "nodemailer";
import { logger } from "../utils/logger.js";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const esc = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[c]));

export const sendConfirmationEmail = async ({
  to,
  name,
  event,
  registrationId,
  ticketName,
}) => {
  
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER) {
    logger.warn("email", `Skipped (SMTP not configured) for ${to}`);
    return;
  }

  const date = new Date(event.date).toLocaleDateString("en-IN", {
    dateStyle: "full",
    timeZone: "UTC",
  });

  const where = event.mode === "online" ? "Online" : event.venue;

  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to,
    subject: `Registration confirmed: ${event.name}`,
    html: `
      <h2>You're registered, ${esc(name)}!</h2>
      <p><b>Event:</b> ${esc(event.name)}</p>
      <p><b>Date:</b> ${esc(date)}, ${esc(event.startTime)} - ${esc(event.endTime)}</p>
      <p><b>Where:</b> ${esc(where)}</p>
      <p><b>Ticket:</b> ${esc(ticketName)}</p>
      <p><b>Registration ID:</b> ${esc(registrationId)}</p>
      <p><a href="${process.env.CLIENT_URL}/event/${esc(event.slug)}">View event page</a></p>`,
  });

  
  logger.info("email", `Confirmation sent to ${to}`);
};
