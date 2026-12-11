import api from "./axios";

export const signupApi = (formData) => api.post("/auth/signup", formData).then((r) => r.data);
export const loginApi = (body) => api.post("/auth/login", body).then((r) => r.data);
export const logoutApi = () => api.post("/auth/logout").then((r) => r.data);
export const meApi = () => api.get("/auth/me").then((r) => r.data);