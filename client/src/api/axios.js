import axios from "axios";
import { log, logError } from "../utils/logger";

const api = axios.create({ baseURL: "/api", withCredentials: true });

const label = (c) => `${c.method?.toUpperCase()} ${c.url}`;
const elapsed = (c) => (c?.metadata ? Math.round(performance.now() - c.metadata.start) : 0);

api.interceptors.request.use((config) => {
  config.metadata = { start: performance.now() };
  log("API", `→ ${label(config)}`, config.data instanceof FormData ? "[FormData]" : config.data);
  return config;
});

api.interceptors.response.use(
  (res) => {
    log("API", `✓ ${res.status} ${label(res.config)} (${elapsed(res.config)}ms)`, res.data);
    return res;
  },
  (err) => {
    const status = err.response?.status ?? "NETWORK";
    logError("API", `✗ ${status} ${err.config ? label(err.config) : ""} (${elapsed(err.config)}ms)`, err.response?.data ?? err.message);
    return Promise.reject(err);
  }
);

export const getErrorMessage = (err, fallback = "Something went wrong") =>
  err.response?.data?.message ||
  (err.request && !err.response ? "Cannot reach the server. Is the backend running?" : fallback);

export const getFieldErrors = (err) =>
  Object.fromEntries((err.response?.data?.errors || []).map((e) => [e.field, e.message]));

export default api;