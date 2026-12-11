import { useState } from "react";
import toast from "react-hot-toast";
import Input from "../ui/Input";
import Button from "../ui/Button";
import { updateRegSettings } from "../../api/event.api";
import { getErrorMessage, getFieldErrors } from "../../api/axios";
import { toLocalInput } from "../../utils/format";

export default function CapacityForm({ event, onSaved }) {
  const [max, setMax] = useState(event.maxRegistrations ?? "");
  const [start, setStart] = useState(toLocalInput(event.regStart));
  const [end, setEnd] = useState(toLocalInput(event.regEnd));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const save = async () => {
    const errs = {};
    if (max !== "" && (!Number.isInteger(Number(max)) || Number(max) < 1)) errs.max = "Enter a whole number (1 or more)";
    if (start && end && new Date(start) >= new Date(end)) errs.end = "End must be after start";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    try {
      await updateRegSettings(event._id, {
        maxRegistrations: max === "" ? null : Number(max),
        regStart: start ? new Date(start).toISOString() : null,
        regEnd: end ? new Date(end).toISOString() : null,
      });
      toast.success("Capacity settings saved");
      onSaved();
    } catch (err) {
      const fe = getFieldErrors(err);
      setErrors({ max: fe.maxRegistrations, end: fe.regEnd });
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="card space-y-4">
      <div>
        <h2 className="font-semibold">Capacity & registration window</h2>
        <p className="text-sm text-gray-500">Currently {event.registrationCount} registered. Leave a field empty for no limit.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Input label="Max registrations (event)" type="number" min="1" value={max} onChange={(e) => setMax(e.target.value)} error={errors.max} />
        <Input label="Registration starts" type="datetime-local" value={start} onChange={(e) => setStart(e.target.value)} />
        <Input label="Registration ends" type="datetime-local" value={end} onChange={(e) => setEnd(e.target.value)} error={errors.end} />
      </div>
      <Button loading={saving} onClick={save}>Save settings</Button>
    </div>
  );
}