import { useState } from "react";
import toast from "react-hot-toast";
import Input from "../ui/Input";
import Field from "../ui/Field";
import Button from "../ui/Button";
import ImageUpload from "../ui/ImageUpload";
import { validateEvent } from "../../utils/validators";
import { EMPTY_EVENT, EVENT_CATEGORIES } from "../../utils/event";
import { getErrorMessage, getFieldErrors } from "../../api/axios";
import { log } from "../../utils/logger";

const STEPS = [
  { title: "Basics", fields: ["name", "category", "description", "date", "startTime", "endTime", "mode", "venue", "onlineLink"] },
  { title: "Media", fields: [] },
  { title: "Organizer", fields: ["organizerName", "contactEmail", "contactPhone"] },
];

export default function EventForm({ initial, submitLabel, onSubmit }) {
  const [values, setValues] = useState(initial || EMPTY_EVENT);
  const [errors, setErrors] = useState({});
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);

  const set = (name, value) => {
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((e) => ({ ...e, [name]: undefined }));
  };
  const onChange = (e) => set(e.target.name, e.target.value);
  const stepOf = (name) => Math.max(STEPS.findIndex((s) => s.fields.includes(name)), 0);

  const next = () => {
    const all = validateEvent(values);
    const mine = Object.fromEntries(Object.entries(all).filter(([k]) => STEPS[step].fields.includes(k)));
    setErrors(mine);
    if (Object.keys(mine).length) {
      log("FORM", `Step ${step + 1} validation failed`, mine);
      return;
    }
    setStep(step + 1);
  };

  const submit = async () => {
    const all = validateEvent(values);
    if (Object.keys(all).length) {
      log("FORM", "Event validation failed", all);
      setErrors(all);
      setStep(stepOf(Object.keys(all)[0]));
      toast.error("Please fix the highlighted fields");
      return;
    }
    const payload = Object.fromEntries(
      Object.entries(values).map(([k, v]) => [k, typeof v === "string" ? v.trim() : v])
    );
    setSaving(true);
    try {
      await onSubmit(payload);
    } catch (err) {
      const fe = getFieldErrors(err);
      if (Object.keys(fe).length) {
        setErrors(fe);
        setStep(stepOf(Object.keys(fe)[0]));
      }
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const isLast = step === STEPS.length - 1;
  const e = errors;

  return (
    <form noValidate onSubmit={(ev) => ev.preventDefault()} className="space-y-6">
      <div className="flex gap-2">
        {STEPS.map((s, i) => (
          <button
            key={s.title} type="button" onClick={() => setStep(i)}
            className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium ${
              i === step ? "border-indigo-600 bg-indigo-50 text-indigo-700" : "border-gray-200 bg-white text-gray-500"
            }`}
          >
            {i + 1}. {s.title}
          </button>
        ))}
      </div>

      <div className="card space-y-4">
        {step === 0 && (
          <>
            <Input label="Event name" required name="name" value={values.name} onChange={onChange} error={e.name} maxLength={120} placeholder="TechFest 2027" />
            <Input label="Category" required as="select" name="category" value={values.category} onChange={onChange} error={e.category}>
              <option value="">Select category</option>
              {EVENT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </Input>
            <Input label="Description" required as="textarea" rows={4} name="description" value={values.description} onChange={onChange} error={e.description} />
            <div className="grid gap-4 sm:grid-cols-3">
              <Input label="Date" required type="date" name="date" value={values.date} onChange={onChange} error={e.date} />
              <Input label="Start time" required type="time" name="startTime" value={values.startTime} onChange={onChange} error={e.startTime} />
              <Input label="End time" required type="time" name="endTime" value={values.endTime} onChange={onChange} error={e.endTime} />
            </div>
            <Field label="Mode" required>
              <div className="flex gap-6">
                {["offline", "online"].map((m) => (
                  <label key={m} className="flex items-center gap-2 text-sm capitalize">
                    <input type="radio" name="mode" checked={values.mode === m} onChange={() => set("mode", m)} />
                    {m}
                  </label>
                ))}
              </div>
            </Field>
            {values.mode === "offline" ? (
              <Input label="Venue / location" required name="venue" value={values.venue} onChange={onChange} error={e.venue} maxLength={200} />
            ) : (
              <Input label="Meeting link (optional)" name="onlineLink" value={values.onlineLink} onChange={onChange} error={e.onlineLink} placeholder="https://..." />
            )}
          </>
        )}

        {step === 1 && (
          <div className="grid gap-6 sm:grid-cols-2">
            <ImageUpload label="Event banner" value={values.banner} onChange={(u) => set("banner", u)} hint="Wide image works best (e.g. 1200×400). Max 2MB." />
            <ImageUpload label="Event logo" value={values.logo} onChange={(u) => set("logo", u)} hint="Square image. Max 2MB." heightClass="h-32 w-32" />
          </div>
        )}

        {step === 2 && (
          <>
            <Input label="Organizer name" required name="organizerName" value={values.organizerName} onChange={onChange} error={e.organizerName} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Contact email" required type="email" name="contactEmail" value={values.contactEmail} onChange={onChange} error={e.contactEmail} />
              <Input label="Contact phone" required name="contactPhone" value={values.contactPhone} onChange={onChange} error={e.contactPhone} />
            </div>
          </>
        )}
      </div>

      <div className="flex justify-between">
        <Button variant="outline" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</Button>
        <div className="flex gap-2">
          {!isLast && <Button variant={initial ? "outline" : "primary"} onClick={next}>Next</Button>}
          {(isLast || initial) && <Button loading={saving} onClick={submit}>{submitLabel}</Button>}
        </div>
      </div>
    </form>
  );
}