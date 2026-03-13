import { NextRequest, NextResponse } from "next/server";

import { connectToDatabase } from "@/lib/db";
import { buildRequestContext } from "@/lib/request-context";
import { emitDashboardEvent } from "@/lib/socket";
import { sessionSchema } from "@/lib/validation";
import { VisitorSession } from "@/models/VisitorSession";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const payload = sessionSchema.parse(await request.json());
    const context = await buildRequestContext(request);

    await connectToDatabase();

    const session = await VisitorSession.findOneAndUpdate(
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
          hasOpenedModal: payload.hasOpenedModal,
          sessionStartTime: payload.sessionStartTime ? new Date(payload.sessionStartTime) : null,
        },
      },
      { new: true, upsert: true },
    ).lean();

    emitDashboardEvent("session:updated", {
      sessionId: payload.sessionId,
    });

    return NextResponse.json({ ok: true, session });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Unable to store session",
      },
      { status: 400 },
    );
  }
}