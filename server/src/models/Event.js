import mongoose from "mongoose";
const { Schema } = mongoose;

const sectionSchema = new Schema({
  type: {
    type: String,
    required: true,
    enum: ["about", "schedule", "speakers", "sponsors", "venue", "faqs", "contact"],
  },
  title: { type: String, default: "" },
  enabled: { type: Boolean, default: true },
  content: { type: Schema.Types.Mixed, default: {} },
});

const formFieldSchema = new Schema(
  {
    key: { type: String, required: true },
    label: { type: String, required: true },
    type: {
      type: String,
      required: true,
      enum: ["text", "textarea", "email", "phone", "number", "dropdown", "radio", "checkbox", "date"],
    },
    required: { type: Boolean, default: false },
    options: { type: [String], default: [] },
    minLength: Number,
    maxLength: Number,
    min: Number,
    max: Number,
  },
  { _id: false }
);

const eventSchema = new Schema(
  {
    orgId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
    slug: { type: String, required: true, unique: true },
    status: {
      type: String,
      enum: ["draft", "published", "unpublished", "cancelled"],
      default: "draft",
    },

    name: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    date: { type: Date, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    mode: { type: String, enum: ["online", "offline"], required: true },
    venue: { type: String, default: "" },
    onlineLink: { type: String, default: "" },
    organizerName: { type: String, required: true },
    contactEmail: { type: String, required: true },
    contactPhone: { type: String, required: true },
    banner: String,
    logo: String,

    registrationOpen: { type: Boolean, default: true },
    regStart: Date,
    regEnd: Date,
    maxRegistrations: { type: Number, default: null },
    registrationCount: { type: Number, default: 0 },

    heroHeading: { type: String, default: "" },
    heroSubheading: { type: String, default: "" },
    theme: {
      primaryColor: { type: String, default: "#4f46e5" },
      backgroundColor: { type: String, default: "#ffffff" },
      font: { type: String, default: "Inter" },
    },
    sections: [sectionSchema],
    formFields: [formFieldSchema],
  },
  { timestamps: true }
);

export default mongoose.model("Event", eventSchema);