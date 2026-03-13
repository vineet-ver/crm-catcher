export type LeadStatus = "draft" | "submitted";
export type SaveReason = "typing" | "phone" | "autofill" | "submit" | "session";

export interface LeadPayload {
  sessionId: string;
  name?: string;
  phone?: string;
  email?: string;
  city?: string;
  interestedService?: string;
  screenResolution?: string;
  timezone?: string;
  language?: string;
  sessionStartTime?: string;
  sessionDuration?: number;
  interactionCount?: number;
  focusedFields?: string[];
  autofillDetected?: boolean;
  saveReason?: SaveReason;
}

export interface SessionPayload {
  sessionId: string;
  screenResolution?: string;
  timezone?: string;
  language?: string;
  sessionStartTime?: string;
  sessionDuration?: number;
  hasOpenedModal?: boolean;
}

export interface RequestContext {
  ipAddress: string;
  userAgent: string;
  browser: string;
  operatingSystem: string;
  device: string;
}

export interface LeadQueryOptions {
  page: number;
  limit: number;
  status?: LeadStatus;
  today?: boolean;
  search?: string;
}