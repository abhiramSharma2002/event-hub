import { customAlphabet } from "nanoid";

const gen = customAlphabet("ABCDEFGHJKLMNPQRSTUVWXYZ23456789", 8);
export const generateRegistrationId = () => `EVT-${gen()}`;