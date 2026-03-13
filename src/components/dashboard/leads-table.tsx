"use client";

import { Download, Filter, Search } from "lucide-react";

import { formatTimestamp, titleCase } from "@/lib/formatters";

interface LeadRecord {
  _id: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  status: "draft" | "submitted";
  ipAddress: string;
  device: string;
  createdAt: string;
}

interface LeadsTableProps {
  leads: LeadRecord[];
  page: number;
  pages: number;
  search: string;
  status: "all" | "draft" | "submitted";
  todayOnly: boolean;
  onPageChange: (page: number) => void;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: "all" | "draft" | "submitted") => void;
  onTodayToggle: () => void;
}

export function LeadsTable({
  leads,
  page,
  pages,
  search,
  status,
  todayOnly,
  onPageChange,
  onSearchChange,
  onStatusChange,
  onTodayToggle,
}: LeadsTableProps) {
  const params = new URLSearchParams();
  if (status !== "all") {
    params.set("status", status);
  }
  if (todayOnly) {
    params.set("today", "true");
  }
  if (search) {
    params.set("search", search);
  }

  return (
    <div className="glass-panel rounded-[28px] p-5 animate-fade">
      <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h3 className="section-title text-xl font-semibold text-white">Lead management</h3>
          <p className="mt-1 text-sm text-white/60">Search, filter, export, and inspect captured draft behavior.</p>
        </div>
        <a
          href={`/api/leads/export?${params.toString()}`}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-white transition hover:border-cyan-300/35 hover:bg-cyan-300/10"
        >
          <Download className="h-4 w-4" />
          Export CSV
        </a>
      </div>

      <div className="mb-5 grid gap-3 lg:grid-cols-[minmax(0,1fr)_auto_auto_auto] lg:items-center">
        <label className="glass-soft flex items-center gap-3 rounded-2xl px-4 py-3 text-white/70">
          <Search className="h-4 w-4 text-cyan-300" />
          <input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search by phone, name, email, or city"
            className="w-full bg-transparent text-sm outline-none placeholder:text-white/30"
          />
        </label>

        <div className="glass-soft inline-flex items-center rounded-2xl p-1 text-sm text-white/70">
          {(["all", "draft", "submitted"] as const).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => onStatusChange(value)}
              className={`rounded-xl px-3 py-2 transition ${
                status === value ? "bg-cyan-300/15 text-white" : "hover:bg-white/5"
              }`}
            >
              {titleCase(value)}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onTodayToggle}
          className={`inline-flex items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-sm font-medium transition ${
            todayOnly
              ? "border-cyan-300/40 bg-cyan-300/12 text-white"
              : "border-white/10 bg-white/4 text-white/70 hover:border-white/20"
          }`}
        >
          <Filter className="h-4 w-4" />
          Today
        </button>

        <div className="text-right text-sm text-white/45">Page {page} of {pages}</div>
      </div>

      <div className="table-scroll overflow-x-auto rounded-2xl border border-white/8">
        <table className="min-w-full divide-y divide-white/8 text-left text-sm">
          <thead className="bg-white/[0.03] text-white/60">
            <tr>
              {[
                "Name",
                "Phone",
                "Email",
                "City",
                "Status",
                "IP address",
                "Device",
                "Time captured",
              ].map((label) => (
                <th key={label} className="px-4 py-3 font-medium">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/8 bg-slate-950/18 text-white/82">
            {leads.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-white/45">
                  No captured leads match the current filter set.
                </td>
              </tr>
            ) : (
              leads.map((lead) => (
                <tr key={lead._id} className="hover:bg-white/[0.03]">
                  <td className="px-4 py-3">{lead.name || "Anonymous"}</td>
                  <td className="px-4 py-3">{lead.phone || "-"}</td>
                  <td className="px-4 py-3">{lead.email || "-"}</td>
                  <td className="px-4 py-3">{lead.city || "-"}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] ${
                        lead.status === "submitted"
                          ? "bg-emerald-400/12 text-emerald-300"
                          : "bg-amber-400/12 text-amber-200"
                      }`}
                    >
                      {lead.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-white/55">{lead.ipAddress}</td>
                  <td className="px-4 py-3 text-white/65">{lead.device}</td>
                  <td className="px-4 py-3 text-white/55">{formatTimestamp(lead.createdAt)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex items-center justify-end gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="rounded-full border border-white/10 px-4 py-2 text-sm text-white/70 transition enabled:hover:border-cyan-300/35 enabled:hover:bg-cyan-300/10 disabled:cursor-not-allowed disabled:opacity-45"
        >
          Previous
        </button>
        <button
          type="button"
          disabled={page >= pages}
          onClick={() => onPageChange(page + 1)}
          className="rounded-full border border-white/10 px-4 py-2 text-sm text-white/70 transition enabled:hover:border-cyan-300/35 enabled:hover:bg-cyan-300/10 disabled:cursor-not-allowed disabled:opacity-45"
        >
          Next
        </button>
      </div>
    </div>
  );
}