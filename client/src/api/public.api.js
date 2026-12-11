import api from "./axios";

export const getPublicEvent = (slug) => api.get(`/public/events/${slug}`).then((r) => r.data);
export const registerForEvent = (slug, body) =>
  api.post(`/public/events/${slug}/register`, body).then((r) => r.data);
export const getRegistration = (id) => api.get(`/public/registrations/${id}`).then((r) => r.data);