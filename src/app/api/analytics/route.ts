import { format, subDays } from "date-fns";
import { NextResponse } from "next/server";

import { connectToDatabase } from "@/lib/db";
import { Lead } from "@/models/Lead";
import { VisitorSession } from "@/models/VisitorSession";

export const runtime = "nodejs";

function fillLeadSeries(series: Array<{ _id: string; total: number; draft: number; submitted: number }>) {
  const map = new Map(series.map((item) => [item._id, item]));

  return Array.from({ length: 7 }, (_, index) => {
    const day = subDays(new Date(), 6 - index);
    const key = format(day, "yyyy-MM-dd");
    const value = map.get(key);

    return {
      date: format(day, "MMM d"),
      total: value?.total || 0,
      draft: value?.draft || 0,
      submitted: value?.submitted || 0,
    };
  });
}

export async function GET() {
  try {
    await connectToDatabase();

    const startDate = subDays(new Date(), 6);
    startDate.setHours(0, 0, 0, 0);

    const [totalVisitors, draftLeads, submittedLeads, leadsPerDay, deviceDistribution, browserDistribution, recentLeads] =
      await Promise.all([
        VisitorSession.countDocuments(),
        Lead.countDocuments({ status: "draft" }),
        Lead.countDocuments({ status: "submitted" }),
        Lead.aggregate([
          {
            $match: {
              createdAt: {
                $gte: startDate,
              },
            },
          },
          {
            $group: {
              _id: {
                $dateToString: {
                  format: "%Y-%m-%d",
                  date: "$createdAt",
                },
              },
              total: { $sum: 1 },
              draft: {
                $sum: {
                  $cond: [{ $eq: ["$status", "draft"] }, 1, 0],
                },
              },
              submitted: {
                $sum: {
                  $cond: [{ $eq: ["$status", "submitted"] }, 1, 0],
                },
              },
            },
          },
          {
            $sort: { _id: 1 },
          },
        ]),
        VisitorSession.aggregate([
          {
            $group: {
              _id: "$device",
              total: { $sum: 1 },
            },
          },
          {
            $sort: { total: -1 },
          },
        ]),
        VisitorSession.aggregate([
          {
            $group: {
              _id: "$browser",
              total: { $sum: 1 },
            },
          },
          {
            $sort: { total: -1 },
          },
        ]),
        Lead.find().sort({ createdAt: -1 }).limit(6).lean(),
      ]);

    const conversionRate = totalVisitors === 0 ? 0 : Number(((submittedLeads / totalVisitors) * 100).toFixed(1));

    return NextResponse.json({
      ok: true,
      metrics: {
        totalVisitors,
        draftLeads,
        submittedLeads,
        conversionRate,
      },
      charts: {
        leadsPerDay: fillLeadSeries(leadsPerDay),
        statusDistribution: [
          { label: "Draft Leads", value: draftLeads },
          { label: "Submitted Leads", value: submittedLeads },
        ],
        deviceDistribution: deviceDistribution.map((item) => ({
          label: item._id || "Unknown",
          value: item.total,
        })),
        browserDistribution: browserDistribution.map((item) => ({
          label: item._id || "Other",
          value: item.total,
        })),
      },
      recentLeads,
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Unable to fetch analytics",
      },
      { status: 500 },
    );
  }
}