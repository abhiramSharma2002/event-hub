import { getDashboard } from "../services/dashboard.service.js";

export const dashboard = async (req, res) => res.json(await getDashboard(req.org._id));