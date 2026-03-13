import { z } from "zod";

const optionalString = (maxLength: number) =>
  z
    .string()
    .trim()
    .max(maxLength)
    .optional()
    .transform((value) => value ?? "");

const sessionFieldsSchema = z.object({
  sessionId: z.string().trim().min(6).max(120),
  screenResolution: optionalString(40),
  timezone: optionalString(80),
  language: optionalString(20),
  sessionStartTime: z.string().trim().optional().transform((value) => value ?? ""),
  sessionDuration: z.number().nonnegative().optional().default(0),
});

export const draftLeadSchema = sessionFieldsSchema.extend({
  name: optionalString(120),
  phone: optionalString(40),
  email: optionalString(120),
  city: optionalString(80),
  interestedService: optionalString(120),
  interactionCount: z.number().int().nonnegative().optional().default(0),
  focusedFields: z.array(z.string().trim().max(60)).optional().default([]),
  autofillDetected: z.boolean().optional().default(false),
  saveReason: z.enum(["typing", "phone", "autofill", "submit", "session"]).optional().default("typing"),
});

export const submitLeadSchema = draftLeadSchema.extend({
  saveReason: z.enum(["typing", "phone", "autofill", "submit", "session"]).optional().default("submit"),
});

export const sessionSchema = sessionFieldsSchema.extend({
  hasOpenedModal: z.boolean().optional().default(false),
});

export function hasLeadContent(payload: z.infer<typeof draftLeadSchema>) {
  return Boolean(
    payload.name ||
      payload.phone ||
      payload.email ||
      payload.city ||
      payload.interestedService,
  );
}