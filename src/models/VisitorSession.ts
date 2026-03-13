import { InferSchemaType, Model, Schema, model, models } from "mongoose";

const visitorSessionSchema = new Schema(
  {
    sessionId: {
      type: String,
      required: true,
      unique: true,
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
    hasOpenedModal: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    collection: "visitor_sessions",
  },
);

visitorSessionSchema.index({ createdAt: -1 });

export type VisitorSessionDocument = InferSchemaType<typeof visitorSessionSchema>;
export type VisitorSessionModel = Model<VisitorSessionDocument>;

export const VisitorSession =
  (models.VisitorSession as VisitorSessionModel | undefined) ||
  model<VisitorSessionDocument>("VisitorSession", visitorSessionSchema);