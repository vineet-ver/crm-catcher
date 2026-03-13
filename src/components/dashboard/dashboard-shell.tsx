"use client";

import Link from "next/link";
import { startTransition, useCallback, useDeferredValue, useEffect, useMemo, useState } from "react";
import { Activity, ArrowUpRight, Globe2, Layers3, PhoneCall, Radar } from "lucide-react";

import { BreakdownChart } from "@/components/charts/doughnut-chart";
import { ChartShell } from "@/components/charts/chart-shell";
import { LeadsLineChart } from "@/components/charts/line-chart";
import { LeadsTable } from "@/components/dashboard/leads-table";
import { MetricCard } from "@/components/dashboard/metric-card";
import { fetchJson } from "@/lib/fetcher";
import { formatCompactNumber, formatPercent, formatTimestamp, titleCase } from "@/lib/formatters";
import { getSocket } from "@/lib/socket-client";

interface BreakdownItem {
  label: string;
  value: number;
}

interface AnalyticsPayload {
  metrics: {
    totalVisitors: number;
    draftLeads: number;
    submittedLeads: number;
    conversionRate: number;
  };
  charts: {
    leadsPerDay: Array<{ date: string; total: number; draft: number; submitted: number }>;
    statusDistribution: BreakdownItem[];
    deviceDistribution: BreakdownItem[];
    browserDistribution: BreakdownItem[];
  };
  recentLeads: Array<{
    _id: string;
    name: string;
    status: "draft" | "submitted";
    city: string;
    createdAt: string;
  }>;
}

interface LeadPayload {
  items: Array<{
    _id: string;
    name: string;
    phone: string;
    email: string;
    city: string;
    status: "draft" | "submitted";
    ipAddress: string;
    device: string;
    createdAt: string;
  }>;
  pagination: {
    page: number;
    pages: number;
  };
}

export function DashboardShell() {
  const [analytics, setAnalytics] = useState<AnalyticsPayload | null>(null);
  const [leads, setLeads] = useState<LeadPayload["items"]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"all" | "draft" | "submitted">("all");
  const [todayOnly, setTodayOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const deferredSearch = useDeferredValue(search);

  const loadAnalytics = useCallback(async () => {
    try {
      const payload = await fetchJson<AnalyticsPayload & { ok: boolean }>("/api/analytics");
      setAnalytics(payload);
      setError("");
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load analytics");
    }
  }, []);

  const loadLeads = useCallback(async () => {
    const params = new URLSearchParams({
      page: String(page),
      limit: "8",
    });

    if (status !== "all") {
      params.set("status", status);
    }

    if (todayOnly) {
      params.set("today", "true");
    }

    if (deferredSearch) {
      params.set("search", deferredSearch);
    }

    try {
      const payload = await fetchJson<LeadPayload & { ok: boolean }>(`/api/leads?${params.toString()}`);
      setLeads(payload.items);
      setPages(payload.pagination.pages);
      setError("");
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load leads");
    }
  }, [deferredSearch, page, status, todayOnly]);

  useEffect(() => {
    startTransition(() => {
      Promise.all([loadAnalytics(), loadLeads()]).finally(() => setLoading(false));
    });
  }, [loadAnalytics, loadLeads]);

  useEffect(() => {
    startTransition(() => {
      void loadLeads();
    });
  }, [page, status, todayOnly, deferredSearch, loadLeads]);

  useEffect(() => {
    const socket = getSocket();
    const refresh = () => {
      startTransition(() => {
        void loadAnalytics();
        void loadLeads();
      });
    };

    socket.emit("dashboard:subscribe");
    socket.on("lead:updated", refresh);
    socket.on("analytics:refresh", refresh);
    socket.on("session:updated", refresh);

    return () => {
      socket.emit("dashboard:unsubscribe");
      socket.off("lead:updated", refresh);
      socket.off("analytics:refresh", refresh);
      socket.off("session:updated", refresh);
    };
  }, [loadAnalytics, loadLeads]);

  const quickStats = useMemo(() => {
    if (!analytics) {
      return [];
    }

    return [
      {
        label: "Total visitors",
        value: formatCompactNumber(analytics.metrics.totalVisitors),
        helper: "Unique browsing sessions recorded on the landing page.",
        accent: "bg-cyan-300",
      },
      {
        label: "Draft leads",
        value: formatCompactNumber(analytics.metrics.draftLeads),
        helper: "Sessions where form interaction produced a saved draft.",
        accent: "bg-amber-300",
      },
      {
        label: "Submitted leads",
        value: formatCompactNumber(analytics.metrics.submittedLeads),
        helper: "Users who completed the full submit event after autosave.",
        accent: "bg-emerald-300",
      },
      {
        label: "Conversion rate",
        value: formatPercent(analytics.metrics.conversionRate),
        helper: "Submitted leads divided by total tracked visitors.",
        accent: "bg-sky-300",
      },
    ];
  }, [analytics]);

  return (
    <main className="app-shell px-4 py-6 sm:px-6 lg:px-10">
      <div className="relative z-10 mx-auto flex max-w-7xl flex-col gap-6">
        <header className="glass-panel animate-rise rounded-[32px] px-6 py-6 sm:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-3xl">
              <span className="eyebrow">
                <Radar className="h-4 w-4" />
                Live tracking console
              </span>
              <h1 className="section-title mt-4 text-4xl font-semibold text-white sm:text-5xl">
                Auto-Capture lead dashboard with draft intelligence and real-time visibility.
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-white/65 sm:text-lg">
                This admin view monitors every visitor session, delayed popup interaction, autofill detection event, and draft conversion path in one place.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="glass-soft rounded-3xl p-4">
                <p className="text-sm text-white/45">Live status</p>
                <div className="mt-2 flex items-center gap-3 text-white">
                  <span className="h-3 w-3 animate-pulse rounded-full bg-emerald-300" />
                  Socket-connected dashboard feed
                </div>
              </div>
              <Link
                href="/"
                className="glass-soft flex items-center justify-between rounded-3xl p-4 transition hover:border-cyan-300/30 hover:bg-cyan-300/10"
              >
                <div>
                  <p className="text-sm text-white/45">Replay the visitor flow</p>
                  <p className="mt-2 font-semibold text-white">Open landing demo</p>
                </div>
                <ArrowUpRight className="h-5 w-5 text-cyan-300" />
              </Link>
            </div>
          </div>
        </header>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {loading && quickStats.length === 0
            ? Array.from({ length: 4 }, (_, index) => (
                <div key={index} className="glass-panel h-40 animate-pulse rounded-3xl" />
              ))
            : quickStats.map((item) => <MetricCard key={item.label} {...item} />)}
        </section>

        {error ? (
          <div className="glass-panel rounded-3xl border border-rose-400/20 px-5 py-4 text-sm text-rose-100">
            Dashboard data is unavailable: {error}. Start MongoDB and refresh the page to enable persistence-backed analytics.
          </div>
        ) : null}

        <section className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
          <ChartShell title="Lead velocity" subtitle="Daily draft and submitted activity across the last seven days.">
            <LeadsLineChart data={analytics?.charts.leadsPerDay || []} />
          </ChartShell>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-1">
            <ChartShell title="Lead status split" subtitle="Draft capture against final submissions.">
              <BreakdownChart data={analytics?.charts.statusDistribution || []} />
            </ChartShell>
          </div>
        </section>

        <section className="grid gap-5 xl:grid-cols-[1fr_1fr_0.9fr]">
          <ChartShell title="Device distribution" subtitle="Where visitors are interacting from.">
            <BreakdownChart data={analytics?.charts.deviceDistribution || []} />
          </ChartShell>

          <ChartShell title="Browser distribution" subtitle="Browser fingerprint mix for tracked sessions.">
            <BreakdownChart data={analytics?.charts.browserDistribution || []} />
          </ChartShell>

          <div className="glass-panel rounded-[28px] p-5 animate-fade">
            <div className="mb-5 flex items-center gap-3">
              <Activity className="h-5 w-5 text-cyan-300" />
              <h3 className="section-title text-xl font-semibold text-white">Recent capture feed</h3>
            </div>
            <div className="space-y-3">
              {(analytics?.recentLeads || []).map((lead) => (
                <div key={lead._id} className="glass-soft rounded-2xl p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-white">{lead.name || "Anonymous visitor"}</p>
                      <p className="mt-1 text-sm text-white/45">{lead.city || "Unknown city"}</p>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] ${
                        lead.status === "submitted"
                          ? "bg-emerald-400/12 text-emerald-300"
                          : "bg-amber-400/12 text-amber-200"
                      }`}
                    >
                      {titleCase(lead.status)}
                    </span>
                  </div>
                  <p className="mt-3 text-sm text-white/50">{formatTimestamp(lead.createdAt)}</p>
                </div>
              ))}
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
              <div className="glass-soft rounded-2xl p-4 text-sm text-white/60">
                <div className="mb-2 flex items-center gap-2 text-cyan-300">
                  <Globe2 className="h-4 w-4" />
                  Visitor overview
                </div>
                Sessions count visitors even when they never press submit.
              </div>
              <div className="glass-soft rounded-2xl p-4 text-sm text-white/60">
                <div className="mb-2 flex items-center gap-2 text-amber-300">
                  <Layers3 className="h-4 w-4" />
                  Draft intelligence
                </div>
                Drafts upsert by session so repeated edits do not multiply rows.
              </div>
              <div className="glass-soft rounded-2xl p-4 text-sm text-white/60">
                <div className="mb-2 flex items-center gap-2 text-emerald-300">
                  <PhoneCall className="h-4 w-4" />
                  Phone-first trigger
                </div>
                When phone becomes non-empty, the client sends an immediate draft event.
              </div>
            </div>
          </div>
        </section>

        <LeadsTable
          leads={leads}
          page={page}
          pages={pages}
          search={search}
          status={status}
          todayOnly={todayOnly}
          onPageChange={setPage}
          onSearchChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          onStatusChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
          onTodayToggle={() => {
            setTodayOnly((current) => !current);
            setPage(1);
          }}
        />
      </div>
    </main>
  );
}