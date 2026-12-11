import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import DynamicField from "./DynamicField";
import { registerForEvent } from "../../api/public.api";
import { getErrorMessage, getFieldErrors } from "../../api/axios";
import { validateRegistration } from "../../utils/validators";
import { formatDateTime } from "../../utils/format";
import { Spinner } from "../ui/Loader";
import { log } from "../../utils/logger";

export default function RegistrationForm({ event, preview = false }) {
  const navigate = useNavigate();
  const tickets = event.ticketCategories || [];
  const [ticketId, setTicketId] = useState(() => tickets.find((t) => t.remaining > 0)?._id || "");
  const [answers, setAnswers] = useState({});
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const state = event.registrationState;
  const closedMessages = {
    closed: "Registrations are closed for this event.",
    not_started: `Registrations open on ${formatDateTime(event.regStart)}.`,
    ended: "The registration period has ended.",
    sold_out: "This event is sold out.",
    unavailable: "This event is not available.",
  };

  if (state !== "open") {
    return (
      <div className="rounded-2xl bg-white p-6 text-center text-gray-900 shadow-lg">
        <h2 className="text-xl font-bold">Registration</h2>
        <p className="mt-2 text-gray-600">{closedMessages[state] || "Registration is not available."}</p>
      </div>
    );
  }

  if (tickets.length === 0) {
    return (
      <div className="rounded-2xl bg-white p-6 text-center text-gray-900 shadow-lg">
        <p className="text-gray-600">No ticket categories yet. Add some in the Tickets tab.</p>
      </div>
    );
  }

  const setAnswer = (key, value) => {
    setAnswers((a) => ({ ...a, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (preview) {
      toast("Registration is disabled in preview mode", { icon: "👀" });
      return;
    }
    const errs = validateRegistration(event.formFields, answers, ticketId);
    setErrors(errs);
    if (Object.keys(errs).length) {
      log("FORM", "Client validation failed", errs);
      toast.error("Please fix the highlighted fields");
      return;
    }

    setSubmitting(true);
    try {
      const { registration } = await registerForEvent(event.slug, { ticketCategoryId: ticketId, answers });
      log("FORM", "Registration success", registration);
      navigate(`/registration/${registration.registrationId}`);
    } catch (err) {
      const fe = getFieldErrors(err);
      if (Object.keys(fe).length) setErrors(fe);
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="rounded-2xl bg-white p-6 text-gray-900 shadow-lg">
      <h2 className="text-xl font-bold">Register for this event</h2>
      {event.seatsRemaining != null && (
        <p className="mt-1 text-sm text-gray-600">
          Seats remaining: <b>{event.seatsRemaining}</b>
        </p>
      )}
      {event.regEnd && <p className="text-sm text-gray-600">Registration closes {formatDateTime(event.regEnd)}</p>}

      <div className="mt-5">
        <p className="label">Ticket category <span className="text-red-500">*</span></p>
        <div className="grid gap-2 sm:grid-cols-2">
          {tickets.map((t) => {
            const soldOut = t.remaining <= 0;
            return (
              <label
                key={t._id}
                className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 ${
                  ticketId === t._id ? "border-[var(--primary)] ring-1 ring-[var(--primary)]" : "border-gray-300"
                } ${soldOut ? "cursor-not-allowed opacity-50" : ""}`}
              >
                <input
                  type="radio" name="ticket" className="mt-1" disabled={soldOut}
                  checked={ticketId === t._id}
                  onChange={() => { setTicketId(t._id); setErrors((x) => ({ ...x, ticketCategoryId: undefined })); }}
                />
                <span>
                  <span className="block font-medium">{t.name}</span>
                  {t.description && <span className="block text-xs text-gray-500">{t.description}</span>}
                  <span className="block text-xs text-gray-600">{soldOut ? "Sold out" : `${t.remaining} left`}</span>
                </span>
              </label>
            );
          })}
        </div>
        {errors.ticketCategoryId && <p className="mt-1 text-xs text-red-600">{errors.ticketCategoryId}</p>}
      </div>

      <div className="mt-5 space-y-4">
        {event.formFields.map((f) => (
          <DynamicField key={f.key} field={f} value={answers[f.key]} error={errors[f.key]}
            onChange={(v) => setAnswer(f.key, v)} />
        ))}
      </div>

      <button
        type="submit" disabled={submitting}
        className="btn mt-6 w-full py-3 text-white"
        style={{ backgroundColor: "var(--primary)" }}
      >
        {submitting && <Spinner className="h-4 w-4" />}
        {preview ? "Register (disabled in preview)" : "Complete registration"}
      </button>
    </form>
  );
}