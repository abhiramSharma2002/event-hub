const COLORS = { API: "#2563eb", AUTH: "#16a34a", UI: "#9333ea", FORM: "#d97706" };
const enabled = import.meta.env.DEV;

export const log = (scope, message, data) => {
  if (!enabled) return;
  const style = `color:${COLORS[scope] || "#6b7280"};font-weight:bold`;
  if (data === undefined) console.log(`%c[${scope}]`, style, message);
  else console.log(`%c[${scope}]`, style, message, data);
};

export const logError = (scope, message, data) => {
  if (!enabled) return;
  console.error(`[${scope}] ${message}`, data ?? "");
};