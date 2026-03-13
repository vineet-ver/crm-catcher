import { InferSchemaType, Model, Schema, model, models } from "mongoose";

const leadSchema = new Schema(
  {
    sessionId: {
      type: String,
      required: true,
      index: true,
      unique: true,
    },
    name: {
      type: String,
      default: "",
      trim: true,
    },
    phone: {
      type: String,
      default: "",
      trim: true,
      index: true,
    },
    email: {
      type: String,
      default: "",
      trim: true,
      lowercase: true,
      index: true,
    },
    city: {
      type: String,
      default: "",
      trim: true,
    },
    interestedService: {
      type: String,
      default: "",
      trim: true,
    },
    status: {
      type: String,
      enum: ["draft", "submitted"],
      default: "draft",
      index: true,
    },
    ipAddress: {
      type: String,
      default: "Unknown",
    },
    userAgent: {
      type: String,
      default: "Unknown",
    },
    browser: {
      type: String,
      default: "Other",
      index: true,
    },
    operatingSystem: {
      type: String,
      default: "Other",
    },
    device: {
      type: String,
      default: "Desktop",
      index: true,
    },
    screenResolution: {
      type: String,
      default: "",
    },
    timezone: {
      type: String,
      default: "",
    },
    language: {
      type: String,
      default: "",
    },
    sessionStartTime: {
      type: Date,
      default: null,
    },
    sessionDuration: {
      type: Number,
      default: 0,
    },
    interactionCount: {
      type: Number,
      default: 0,
    },
    focusedFields: {
      type: [String],
      default: [],
    },
    autofillDetected: {
      type: Boolean,
      default: false,
    },
    saveReason: {
      type: String,
      enum: ["typing", "phone", "autofill", "submit", "session"],
      default: "typing",
    },
    lastCapturedAt: {
      type: Date,
      default: Date.now,
    },
    submittedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: "leads",
  },
);

leadSchema.index({ createdAt: -1 });

export type LeadDocument = InferSchemaType<typeof leadSchema>;
export type LeadModel = Model<LeadDocument>;

export const Lead = (models.Lead as LeadModel | undefined) || model<LeadDocument>("Lead", leadSchema);