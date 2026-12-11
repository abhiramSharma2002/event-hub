import Field from "../ui/Field";
import { cx } from "../../utils/cx";

const INPUT_TYPES = { text: "text", email: "email", phone: "tel", number: "number", date: "date" };

export default function DynamicField({ field, value, error, onChange }) {
  const id = `field-${field.key}`;
  const cls = cx("input", error && "input-error");
  let control;

  switch (field.type) {
    case "textarea":
      control = (
        <textarea id={id} rows={4} className={cls} maxLength={field.maxLength || undefined}
          value={value || ""} onChange={(e) => onChange(e.target.value)} />
      );
      break;
    case "dropdown":
      control = (
        <select id={id} className={cls} value={value || ""} onChange={(e) => onChange(e.target.value)}>
          <option value="">Select...</option>
          {field.options.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      );
      break;
    case "radio":
      control = (
        <div className="space-y-2">
          {field.options.map((o) => (
            <label key={o} className="flex items-center gap-2 text-sm">
              <input type="radio" name={field.key} checked={value === o} onChange={() => onChange(o)} />
              {o}
            </label>
          ))}
        </div>
      );
      break;
    case "checkbox": {
      const current = Array.isArray(value) ? value : [];
      control = (
        <div className="space-y-2">
          {field.options.map((o) => (
            <label key={o} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={current.includes(o)}
                onChange={() => onChange(current.includes(o) ? current.filter((x) => x !== o) : [...current, o])}
              />
              {o}
            </label>
          ))}
        </div>
      );
      break;
    }
    default:
      control = (
        <input id={id} type={INPUT_TYPES[field.type] || "text"} className={cls}
          maxLength={field.maxLength || undefined}
          value={value ?? ""} onChange={(e) => onChange(e.target.value)} />
      );
  }

  return (
    <Field label={field.label} required={field.required} error={error} htmlFor={id}>
      {control}
    </Field>
  );
}