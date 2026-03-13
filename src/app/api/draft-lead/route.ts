import { NextRequest, NextResponse } from "next/server";

import { connectToDatabase } from "@/lib/db";
import { buildRequestContext } from "@/lib/request-context";
import { emitDashboardEvent } from "@/lib/socket";
import { draftLeadSchema, hasLeadContent } from "@/lib/validation";
import { Lead } from "@/models/Lead";
import { VisitorSession } from "@/models/VisitorSession";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const payload = draftLeadSchema.parse(await request.json());

    if (!hasLeadContent(payload)) {
      return NextResponse.json(
        {
          ok: false,
          error: "Draft lead payload is empty",
        },
        { status: 400 },
      );
    }

    await connectToDatabase();

    const context = await buildRequestContext(request);
    const existingLead = await Lead.findOne({ sessionId: payload.sessionId }).lean();

    const nextStatus = existingLead?.status === "submitted" ? "submitted" : "draft";
    const focusedFields = Array.from(
      new Set([...(existingLead?.focusedFields || []), ...payload.focusedFields]),
    );

    const lead = await Lead.findOneAndUpdate(
      { sessionId: payload.sessionId },
      {
        $set: {
          name: payload.name || existingLead?.name || "",
          phone: payload.phone || existingLead?.phone || "",
          email: payload.email || existingLead?.email || "",
          city: payload.city || existingLead?.city || "",
          interestedService: payload.interestedService || existingLead?.interestedService || "",
          ipAddress: context.ipAddress,
          userAgent: context.userAgent,
          browser: context.browser,
          operatingSystem: context.operatingSystem,
          device: context.device,
          screenResolution: payload.screenResolution || existingLead?.screenResolution || "",
          timezone: payload.timezone || existingLead?.timezone || "",
          language: payload.language || existingLead?.language || "",
          sessionStartTime: payload.sessionStartTime
            ? new Date(payload.sessionStartTime)
            : (existingLead?.sessionStartTime ?? null),
          sessionDuration: payload.sessionDuration,
          interactionCount: Math.max(existingLead?.interactionCount || 0, payload.interactionCount),
          focusedFields,
          autofillDetected: Boolean(existingLead?.autofillDetected || payload.autofillDetected),
          saveReason: payload.saveReason,
          lastCapturedAt: new Date(),
          status: nextStatus,
        },
        $setOnInsert: {
          submittedAt: null,
        },
      },
      { new: true, upsert: true },
    ).lean();

    await VisitorSession.findOneAndUpdate(
      { sessionId: payload.sessionId },
      {
        $set: {
          ipAddress: context.ipAddress,
          userAgent: context.userAgent,
          browser: context.browser,
          operatingSystem: context.operatingSystem,
          device: context.device,
          screenResolution: payload.screenResolution,
          timezone: payload.timezone,
          language: payload.language,
          sessionDuration: payload.sessionDuration,
          sessionStartTime: payload.sessionStartTime ? new Date(payload.sessionStartTime) : null,
          hasOpenedModal: true,
        },
      },
      { new: true, upsert: true },
    );

    emitDashboardEvent("lead:updated", {
      sessionId: payload.sessionId,
      status: nextStatus,
    });
    emitDashboardEvent("analytics:refresh", { sessionId: payload.sessionId });

    return NextResponse.json({ ok: true, lead });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Unable to store draft lead",
      },
      { status: 400 },
    );
  }
}