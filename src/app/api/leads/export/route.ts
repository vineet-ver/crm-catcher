import { Parser } from "json2csv";
import { NextRequest } from "next/server";

import { buildLeadFilter, parseLeadQuery } from "@/lib/lead-query";
import { connectToDatabase } from "@/lib/db";
import { Lead } from "@/models/Lead";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  await connectToDatabase();

  const options = parseLeadQuery(request.nextUrl.searchParams);
  const filter = buildLeadFilter(options);
  const leads = await Lead.find(filter).sort({ createdAt: -1 }).lean();

  const parser = new Parser({
    fields: [
      { label: "Name", value: "name" },
      { label: "Phone", value: "phone" },
      { label: "Email", value: "email" },
      { label: "City", value: "city" },
      { label: "Interested Service", value: "interestedService" },
      { label: "Status", value: "status" },
      { label: "IP Address", value: "ipAddress" },
      { label: "Device", value: "device" },
      { label: "Browser", value: "browser" },
      { label: "Screen Resolution", value: "screenResolution" },
      { label: "Timezone", value: "timezone" },
      { label: "Language", value: "language" },
      { label: "Session Duration", value: "sessionDuration" },
      { label: "Captured At", value: "createdAt" },
    ],
  });

  const csv = parser.parse(leads);

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="captured-leads.csv"',
    },
  });
}