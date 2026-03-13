import { NextRequest, NextResponse } from "next/server";

import { buildLeadFilter, parseLeadQuery } from "@/lib/lead-query";
import { connectToDatabase } from "@/lib/db";
import { Lead } from "@/models/Lead";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();

    const options = parseLeadQuery(request.nextUrl.searchParams);
    const filter = buildLeadFilter(options);
    const skip = (options.page - 1) * options.limit;

    const [items, total] = await Promise.all([
      Lead.find(filter).sort({ createdAt: -1 }).skip(skip).limit(options.limit).lean(),
      Lead.countDocuments(filter),
    ]);

    return NextResponse.json({
      ok: true,
      items,
      pagination: {
        page: options.page,
        limit: options.limit,
        total,
        pages: Math.max(1, Math.ceil(total / options.limit)),
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Unable to fetch leads",
      },
      { status: 500 },
    );
  }
}