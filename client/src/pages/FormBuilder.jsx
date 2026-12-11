import { useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import toast from "react-hot-toast";
import Button from "../components/ui/Button";
import { updateForm } from "../api/event.api";
import { getErrorMessage } from "../api/axios";

const TYPES = [
  ["text", "Short text"], ["textarea", "Long text"], ["email", "Email"], ["phone", "Phone"],
  ["number", "Number"], ["dropdown", "Dropdown"], ["radio", "Radio buttons"], ["checkbox", "Checkboxes"], ["date", "Date"],
];
const OPTION_TYPES = ["dropdown", "radio", "checkbox"];
const LOCKED = ["fullName", "email"]; // hata nahi sakte

const PRESETS = [
  { key: "phone", label: "Phone", type: "phone" },
  { key: "collegeUniversity", label: "College / University", type: "text" },
  { key: "courseBranch", label: "Course / Branch", type: "text" },
  { key: "yearOfStudy", label: "Year of Study", type: "dropdown", options: ["1st Year", "2nd Year", "3rd Year", "4th Year", "Other"] },
  { key: "company", label: "Company", type: "text" },
  { key: "designation", label: "Designation", type: "text" },
  { key: "age", label: "Age", type: "number", min: 1, max: 120 },
  { key: "gender", label: "Gender", type: "radio", options: ["Male", "Female", "Other"] },
  { key: "address", label: "Address", type: "textarea" },
];

const toState = (f) => ({
  key: f.key, label: f.label, type: f.type, required: !!f.required,
  optionsText: (f.options || []).join("\n"),
  minLength: f.minLength ?? "", maxLength: f.maxLength ?? "", min: f.min ?? "", max: f.max ?? "",
});

const num = (v) => (v === "" || v == null ? undefined : Number(v));

const toPayload = (f) => {
  const out = { key: f.key, label: f.label.trim(), type: f.type, required: LOCKED.includes(f.key) ? true : f.required };
  if (OPTION_TYPES.includes(f.type)) {
    out.options = [...new Set(f.optionsText.split("\n").map((o) => o.trim()).filter(Boolean))];
  }
  if (["text", "textarea"].includes(f.type)) {
    out.minLength = num(f.minLength);
    out.maxLength = num(f.maxLength);
  }
  if (f.type === "number") {
    out.min = num(f.min);
    out.max = num(f.max);
  }
  return out;
};

const validate = (fields) => {
  for (const f of fields) {
    if (!f.label.trim()) return "Every field needs a label";
    if (OPTION_TYPES.includes(f.type) && toPayload(f).options.length === 0) return `"${f.label}" needs at least one option`;
    if (f.maxLength !== "" && Number(f.maxLength) < 1) return `"${f.label}": max length must be at least 1`;
    if (num(f.minLength) > num(f.maxLength)) return `"${f.label}": min length is more than max length`;
    if (num(f.min) > num(f.max)) return `"${f.label}": min value is more than max value`;
  }
  return "";
};

export default function FormBuilder() {
  const { event, reload } = useOutletContext();
  const [fields, setFields] = useState(() => event.formFields.map(toState));
  const [saving, setSaving] = useState(false);

  const patch = (i, p) => setFields((list) => list.map((f, idx) => (idx === i ? { ...f, ...p } : f)));
  const remove = (i) => setFields((list) => list.filter((_, idx) => idx !== i));
  const move = (i, dir) =>
    setFields((list) => {
      const j = i + dir;
      if (j < 0 || j >= list.length) return list;
      const copy = [...list];
      [copy[i], copy[j]] = [copy[j], copy[i]];
      return copy;
    });

  const add = (preset) => {
    if (fields.length >= 30) return toast.error("Maximum 30 fields");
    // key ek baar ban gayi to kabhi nahi badalti (purane answers match rahein)
    const base = preset
      ? toState({ ...preset, required: false })
      : toState({ key: "f" + Date.now().toString(36), label: "New field", type: "text", required: false });
    setFields((list) => [...list, base]);
  };

  const save = async () => {
    const problem = validate(fields);
    if (problem) return toast.error(problem);
    setSaving(true);
    try {
      await updateForm(event._id, { formFields: fields.map(toPayload) });
      toast.success("Registration form saved");
      await reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-gray-500">This form appears automatically on your public event page.</p>
        <div className="flex gap-2">
          <Link to="../preview" className="btn btn-outline">Preview</Link>
          <Button loading={saving} onClick={save}>Save form</Button>
        </div>
      </div>

      <div className="card">
        <p className="mb-2 text-sm font-medium">Quick add</p>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button key={p.key} type="button" disabled={fields.some((f) => f.key === p.key)} onClick={() => add(p)}
              className="rounded-full border border-gray-300 px-3 py-1 text-xs hover:bg-gray-50 disabled:opacity-40">
              + {p.label}
            </button>
          ))}
        </div>
      </div>

      {fields.map((f, i) => {
        const locked = LOCKED.includes(f.key);
        return (
          <div key={f.key} className="card space-y-3">
            <div className="flex flex-wrap items-end gap-3">
              <div className="min-w-[200px] flex-1">
                <label className="label">Label</label>
                <input className="input" maxLength={100} value={f.label} onChange={(e) => patch(i, { label: e.target.value })} />
              </div>
              <div>
                <label className="label">Type</label>
                <select className="input" disabled={locked} value={f.type} onChange={(e) => patch(i, { type: e.target.value })}>
                  {TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              </div>
              <label className="flex items-center gap-2 pb-2 text-sm">
                <input type="checkbox" disabled={locked} checked={locked || f.required} onChange={(e) => patch(i, { required: e.target.checked })} />
                Required
              </label>
              <div className="flex gap-1 pb-1">
                <button type="button" className="btn btn-outline px-2 py-1" disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
                <button type="button" className="btn btn-outline px-2 py-1" disabled={i === fields.length - 1} onClick={() => move(i, 1)}>↓</button>
                <button type="button" className="btn btn-ghost px-2 py-1 text-red-600 disabled:opacity-30" disabled={locked} onClick={() => remove(i)}>✕</button>
              </div>
            </div>

            {OPTION_TYPES.includes(f.type) && (
              <div>
                <label className="label">Options (one per line)</label>
                <textarea className="input" rows={3} value={f.optionsText} onChange={(e) => patch(i, { optionsText: e.target.value })} />
              </div>
            )}

            {["text", "textarea"].includes(f.type) && (
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label">Min length</label><input type="number" min="0" className="input" value={f.minLength} onChange={(e) => patch(i, { minLength: e.target.value })} /></div>
                <div><label className="label">Max length</label><input type="number" min="1" className="input" value={f.maxLength} onChange={(e) => patch(i, { maxLength: e.target.value })} /></div>
              </div>
            )}

            {f.type === "number" && (
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label">Min value</label><input type="number" className="input" value={f.min} onChange={(e) => patch(i, { min: e.target.value })} /></div>
                <div><label className="label">Max value</label><input type="number" className="input" value={f.max} onChange={(e) => patch(i, { max: e.target.value })} /></div>
              </div>
            )}
          </div>
        );
      })}

      <Button variant="outline" onClick={() => add()}>+ Add custom field</Button>
    </div>
  );
}