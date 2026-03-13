"use client";

import Link from "next/link";
import { startTransition, useCallback, useEffect, useMemo, useState } from "react";
import { ArrowRight, ChartNoAxesCombined, Clock3, Layers, Radar, Sparkles, TimerReset } from "lucide-react";

import { LeadCaptureModal } from "@/components/popup-form/lead-capture-modal";
import { fetchJson } from "@/lib/fetcher";
import { getOrCreateSession, getSessionSnapshot } from "@/lib/session-client";

const pillars = [
  {
    title: "Track field interaction",
    description: "Focus, typing, and change listeners reveal intent before a traditional submit event happens.",
  },
  {
    title: "Detect autofill behavior",
    description: "The modal rescans populated fields after open to catch browser-supplied values automatically.",
  },
  {
    title: "Upsert draft leads",
    description: "Partial lead rows are stored against the active visitor session and upgraded to submitted later.",
  },
  {
    title: "Stream live analytics",
    description: "The dashboard refreshes instantly as new sessions, drafts, and submissions are captured.",
  },
];

const statTiles = [
  { label: "Popup trigger", value: "60 sec", helper: "Delayed appearance after session start" },
  { label: "Lead state", value: "Draft-first", helper: "No submit required to persist form data" },
  { label: "Capture inputs", value: "5 fields", helper: "Name, phone, email, city, service" },
];

export function LandingExperience() {
  const [isOpen, setIsOpen] = useState(false);
  const [sessionId, setSessionId] = useState("");
  const [sessionStartTime, setSessionStartTime] = useState("");
  const [modalShown, setModalShown] = useState(false);

  const syncSession = useCallback(async (nextSessionId: string, nextSessionStartTime: string, hasOpenedModal: boolean) => {
    if (!nextSessionId || !nextSessionStartTime) {
      return;
    }

    try {
      await fetchJson("/api/session", {
        method: "POST",
        body: JSON.stringify({
          sessionId: nextSessionId,
          sessionStartTime: nextSessionStartTime,
          hasOpenedModal,
          ...getSessionSnapshot(nextSessionStartTime),
        }),
      });
    } catch {
      // Session tracking should not block the landing demo if MongoDB is unavailable.
    }
  }, []);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const session = getOrCreateSession();
      setSessionId(session.sessionId);
      setSessionStartTime(session.sessionStartTime);
    }, 0);

    return () => {
      window.clearTimeout(timeout);
    };
  }, []);

  useEffect(() => {
    if (!sessionId || !sessionStartTime) {
      return;
    }

    void syncSession(sessionId, sessionStartTime, modalShown);

    const interval = window.setInterval(() => {
      void syncSession(sessionId, sessionStartTime, modalShown);
    }, 30000);

    return () => {
      window.clearInterval(interval);
    };
  }, [modalShown, sessionId, sessionStartTime, syncSession]);

  useEffect(() => {
    if (!sessionId) {
      return;
    }

    const timeout = window.setTimeout(() => {
      setIsOpen(true);
      setModalShown(true);
      void syncSession(sessionId, sessionStartTime, true);
    }, 60000);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [sessionId, sessionStartTime, syncSession]);

  const activityStrip = useMemo(
    () => [
      "Session registered",
      modalShown ? "Popup released" : "Popup pending",
      "Autofill scan armed",
      "Autosave watcher online",
    ],
    [modalShown],
  );

  return (
    <main className="app-shell px-4 py-6 sm:px-6 lg:px-10">
      <div className="relative z-10 mx-auto flex max-w-7xl flex-col gap-6">
        <header className="glass-panel animate-rise rounded-[34px] px-6 py-5 sm:px-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-300 text-slate-950 shadow-lg shadow-cyan-300/20">
                <Radar className="h-6 w-6" />
              </div>
              <div>
                <p className="section-title text-lg font-semibold text-white">Auto-Capture Lead System</p>
                <p className="text-sm text-white/45">Form interaction intelligence for modern marketing funnels</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setIsOpen(true);
                  setModalShown(true);
                  startTransition(() => {
                    void syncSession(sessionId, sessionStartTime, true);
                  });
                }}
                className="inline-flex items-center gap-2 rounded-full bg-cyan-300 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-200"
              >
                Start Tracking Demo
                <ArrowRight className="h-4 w-4" />
              </button>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/4 px-5 py-3 text-sm font-semibold text-white transition hover:border-cyan-300/35 hover:bg-cyan-300/10"
              >
                Open Dashboard
                <ChartNoAxesCombined className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </header>

        <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <div className="glass-panel rounded-[34px] px-6 py-8 sm:px-8 sm:py-10 animate-rise">
            <span className="eyebrow">
              <Sparkles className="h-4 w-4" />
              Premium SaaS tracking demo
            </span>
            <h1 className="section-title mt-6 max-w-4xl text-4xl font-semibold leading-tight text-white sm:text-5xl lg:text-6xl">
              Capture lead intent before submit by tracking form interaction, autofill, and session behavior.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-white/65 sm:text-lg">
              This product simulation mirrors how marketing platforms detect visitor engagement, store draft lead data automatically, and expose conversion analytics through a polished operator dashboard.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              {activityStrip.map((item) => (
                <div key={item} className="metric-chip text-sm text-white/70">
                  {item}
                </div>
              ))}
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              {statTiles.map((tile) => (
                <div key={tile.label} className="glass-soft rounded-3xl p-5">
                  <p className="text-sm text-white/45">{tile.label}</p>
                  <p className="section-title mt-3 text-3xl font-semibold text-white">{tile.value}</p>
                  <p className="mt-2 text-sm text-white/55">{tile.helper}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-5">
            <div className="glass-panel rounded-[34px] p-6 animate-fade">
              <div className="mb-5 flex items-center gap-3 text-cyan-300">
                <TimerReset className="h-5 w-5" />
                <span className="font-semibold">Visitor journey</span>
              </div>
              <div className="space-y-3 text-sm text-white/65">
                {[
                  "1. Session starts the moment a visitor lands.",
                  "2. After 60 seconds the lead modal appears.",
                  "3. Typing, focus, and value changes are monitored.",
                  "4. Autofill scanning checks for pre-populated values.",
                  "5. Any populated field can trigger a draft lead save.",
                  "6. The dashboard updates without a page refresh.",
                ].map((step) => (
                  <div key={step} className="glass-soft rounded-2xl px-4 py-3">
                    {step}
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-panel rounded-[34px] p-6 animate-fade">
              <div className="mb-5 flex items-center gap-3 text-amber-300">
                <Clock3 className="h-5 w-5" />
                <span className="font-semibold">What gets stored</span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  "Name, phone, email, city, service",
                  "IP address and browser fingerprint",
                  "Screen size, language, timezone",
                  "Session duration and capture time",
                ].map((item) => (
                  <div key={item} className="glass-soft rounded-2xl px-4 py-3 text-sm text-white/65">
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {pillars.map((pillar) => (
            <div key={pillar.title} className="glass-panel rounded-[28px] p-5 animate-fade">
              <div className="mb-4 inline-flex rounded-2xl bg-cyan-300/12 p-3 text-cyan-300">
                <Layers className="h-5 w-5" />
              </div>
              <h2 className="section-title text-2xl font-semibold text-white">{pillar.title}</h2>
              <p className="mt-3 text-sm leading-7 text-white/60">{pillar.description}</p>
            </div>
          ))}
        </section>

        <section className="glass-panel rounded-[34px] px-6 py-8 sm:px-8 animate-fade">
          <div className="flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
            <div className="max-w-2xl">
              <span className="eyebrow">
                <ChartNoAxesCombined className="h-4 w-4" />
                Admin visibility
              </span>
              <h2 className="section-title mt-5 text-3xl font-semibold text-white sm:text-4xl">
                Analytics panels reveal visitors, draft capture volume, device mix, and conversion performance in real time.
              </h2>
            </div>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-full border border-cyan-300/25 bg-cyan-300/10 px-5 py-3 font-semibold text-white transition hover:bg-cyan-300/16"
            >
              Explore live dashboard
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </div>

      <LeadCaptureModal
        isOpen={isOpen}
        sessionId={sessionId}
        sessionStartTime={sessionStartTime}
        onClose={() => setIsOpen(false)}
      />
    </main>
  );
}