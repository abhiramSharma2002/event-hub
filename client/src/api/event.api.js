import api from "./axios";

const get = (url, config) => api.get(url, config).then((r) => r.data);
const send = (method, url, body) => api[method](url, body).then((r) => r.data);

export const getDashboard = () => get("/dashboard");

export const createEvent = (body) => send("post", "/events", body);
export const getEvent = (id) => get(`/events/${id}`);
export const updateEvent = (id, body) => send("put", `/events/${id}`, body);
export const deleteEvent = (id) => api.delete(`/events/${id}`).then((r) => r.data);

export const updateLanding = (id, body) => send("put", `/events/${id}/landing`, body);
export const updateForm = (id, body) => send("put", `/events/${id}/form`, body);
export const changeStatus = (id, status) => send("patch", `/events/${id}/status`, { status });
export const updateRegSettings = (id, body) => send("patch", `/events/${id}/registration-settings`, body);
export const getStats = (id) => get(`/events/${id}/stats`);

export const createTicket = (id, body) => send("post", `/events/${id}/tickets`, body);
export const updateTicket = (id, tid, body) => send("put", `/events/${id}/tickets/${tid}`, body);
export const deleteTicket = (id, tid) => api.delete(`/events/${id}/tickets/${tid}`).then((r) => r.data);

export const listParticipants = (id, params) => get(`/events/${id}/registrations`, { params });
export const exportParticipants = (id, params) =>
  api.get(`/events/${id}/registrations/export`, { params, responseType: "blob" }).then((r) => r.data);

export const uploadImage = (file) => {
  const fd = new FormData();
  fd.append("image", file);
  return api.post("/uploads", fd).then((r) => r.data);
};