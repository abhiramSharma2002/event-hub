const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^[0-9+\-\s]{10,15}$/;
const isEmpty = (v) =>
  v === undefined || v === null || v === "" || (Array.isArray(v) && v.length === 0);

const check = (f, v) => {
  switch (f.type) {
    case "text":
    case "textarea":
      if (typeof v !== "string") return { error: "Invalid value" };
      if (f.minLength && v.length < f.minLength)
        return { error: `${f.label} must be at least ${f.minLength} characters` };
      if (f.maxLength && v.length > f.maxLength)
        return { error: `${f.label} must be at most ${f.maxLength} characters` };
      return { value: v };
    case "email":
      return typeof v === "string" && EMAIL.test(v)
        ? { value: v.toLowerCase() }
        : { error: "Enter a valid email address" };
    case "phone":
      return typeof v === "string" && PHONE.test(v)
        ? { value: v }
        : { error: "Enter a valid phone number" };
    case "number": {
      const n = Number(v);
      if (Number.isNaN(n)) return { error: `${f.label} must be a number` };
      if (f.min != null && n < f.min) return { error: `${f.label} must be at least ${f.min}` };
      if (f.max != null && n > f.max) return { error: `${f.label} must be at most ${f.max}` };
      return { value: n };
    }
    case "date":
      return Number.isNaN(Date.parse(v)) ? { error: "Enter a valid date" } : { value: v };
    case "dropdown":
    case "radio":
      return f.options.includes(v)
        ? { value: v }
        : { error: `Select a valid option for ${f.label}` };
    case "checkbox":
      return Array.isArray(v) && v.every((o) => f.options.includes(o))
        ? { value: v }
        : { error: `Select valid options for ${f.label}` };
    default:
      return { error: "Unsupported field type" };
  }
};

export const validateAnswers = (fields, answers = {}) => {
  const errors = {};
  const cleaned = {};

  for (const f of fields) {
    let v = answers[f.key];
    if (typeof v === "string") v = v.trim();

    if (isEmpty(v)) {
      if (f.required) errors[f.key] = `${f.label} is required`;
      continue;
    }
    const result = check(f, v);
    if (result.error) errors[f.key] = result.error;
    else cleaned[f.key] = result.value;
  }
  return { errors, cleaned };
};