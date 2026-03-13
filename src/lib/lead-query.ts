import type { LeadQueryOptions } from "@/lib/types";

export function parseLeadQuery(searchParams: URLSearchParams): LeadQueryOptions {
  const page = Number(searchParams.get("page") || "1");
  const limit = Number(searchParams.get("limit") || "10");
  const status = searchParams.get("status");
  const today = searchParams.get("today") === "true";
  const search = searchParams.get("search")?.trim() || undefined;

  return {
    page: Number.isFinite(page) && page > 0 ? page : 1,
    limit: Number.isFinite(limit) && limit > 0 ? Math.min(limit, 50) : 10,
    status: status === "draft" || status === "submitted" ? status : undefined,
    today,
    search,
  };
}

type LeadFilter = {
  status?: "draft" | "submitted";
  createdAt?: {
    $gte: Date;
    $lte: Date;
  };
  $or?: Array<Record<string, RegExp>>;
};

export function buildLeadFilter(options: LeadQueryOptions): LeadFilter {
  const filter: LeadFilter = {};

  if (options.status) {
    filter.status = options.status;
  }

  if (options.today) {
    const start = new Date();
    start.setHours(0, 0, 0, 0);

    const end = new Date();
    end.setHours(23, 59, 59, 999);

    filter.createdAt = {
      $gte: start,
      $lte: end,
    };
  }

  if (options.search) {
    const regex = new RegExp(options.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [
      { phone: regex },
      { name: regex },
      { email: regex },
      { city: regex },
    ];
  }

  return filter;
}