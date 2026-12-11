import mongoose from "mongoose";

const registrationSchema = new mongoose.Schema(
  {
    registrationId: { type: String, required: true, unique: true },
    eventId: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
    ticketCategoryId: { type: mongoose.Schema.Types.ObjectId, ref: "TicketCategory", required: true },
    name: { type: String, required: true },
    email: { type: String, required: true, lowercase: true },
    phone: { type: String, default: "" },
    answers: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

registrationSchema.index({ eventId: 1, email: 1 }, { unique: true }); // ek email se ek hi baar
registrationSchema.index({ eventId: 1, createdAt: -1 });

export default mongoose.model("Registration", registrationSchema);