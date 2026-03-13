"use client";

import { startTransition, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, CircleDashed, ScanSearch, Send, X } from "lucide-react";

import { fetchJson } from "@/lib/fetcher";
import { formatTimestamp } from "@/lib/formatters";
import { getSessionSnapshot } from "@/lib/session-client";
import type { SaveReason } from "@/lib/types";

type FormKey = "name" | "phone" | "email" | "city" | "interestedService";

interface LeadCaptureModalProps {
  isOpen: boolean;
  sessionId: string;
  sessionStartTime: string;
  onClose: () => void;
}

interface FormState {
  name: string;
  phone: string;
  email: string;
  city: string;
  interestedService: string;
}

const initialState: FormState = {
  name: "",
  phone: "",
  email: "",
  city: "",
  interestedService: "",
};

const services = [
  "Lead recovery automation",
  "Autofill analytics",
  "Conversion orchestration",
  "CRM enrichment",
  "Revenue intelligence",
];

function hasValues(values: FormState) {
  return Object.values(values).some((value) => value.trim().length > 0);
}

export function LeadCaptureModal({ isOpen, sessionId, sessionStartTime, onClose }: LeadCaptureModalProps) {
  const [formData, setFormData] = useState<FormState>(initialState);
  const [focusedFields, setFocusedFields] = useState<FormKey[]>([]);
  const [interactionCount, setInteractionCount] = useState(0);
  const [eventLog, setEventLog] = useState<string[]>([]);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [autofillDetected, setAutofillDetected] = useState(false);
  const [submitMessage, setSubmitMessage] = useState("");
  const saveTimeoutRef = useRef<number | null>(null);
  const fieldRefs = useRef<Record<FormKey, HTMLInputElement | HTMLSelectElement | null>>({
    name: null,
    phone: null,
    email: null,
    city: null,
    interestedService: null,
  });

  const pushEvent = useCallback((message: string) => {
    setEventLog((current) => [message, ...current].slice(0, 5));
  }, []);

  const collectCurrentValues = useCallback(
    (override?: Partial<FormState>) => ({
      name: override?.name ?? fieldRefs.current.name?.value ?? formData.name,
      phone: override?.phone ?? fieldRefs.current.phone?.value ?? formData.phone,
      email: override?.email ?? fieldRefs.current.email?.value ?? formData.email,
      city: override?.city ?? fieldRefs.current.city?.value ?? formData.city,
      interestedService:
        override?.interestedService ?? fieldRefs.current.interestedService?.value ?? formData.interestedService,
    }),
    [formData],
  );

  const persistDraft = useCallback(
    async (saveReason: SaveReason, override?: Partial<FormState>, autofillFlag?: boolean) => {
      if (!sessionId) {
        return;
      }

      const snapshot = collectCurrentValues(override);

      if (!hasValues(snapshot)) {
        return;
      }

      setSaveState("saving");
      pushEvent(`${saveReason} capture dispatched`);

      try {
        await fetchJson("/api/draft-lead", {
          method: "POST",
          body: JSON.stringify({
            sessionId,
            ...snapshot,
            ...getSessionSnapshot(sessionStartTime),
            sessionStartTime,
            interactionCount,
            focusedFields,
            autofillDetected: autofillFlag ?? autofillDetected,
            saveReason,
          }),
        });
        setSaveState("saved");
        const now = new Date().toISOString();
        setLastSavedAt(now);
        pushEvent(`draft saved at ${new Date(now).toLocaleTimeString()}`);
      } catch {
        setSaveState("error");
        pushEvent("draft save failed");
      }
    },
    [autofillDetected, collectCurrentValues, focusedFields, interactionCount, pushEvent, sessionId, sessionStartTime],
  );

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const detectAutofill = () => {
      const values = collectCurrentValues();
      if (!hasValues(values)) {
        return;
      }

      setFormData(values);
      setAutofillDetected(true);
      pushEvent("browser autofill detected");
      startTransition(() => {
        void persistDraft("autofill", values, true);
      });
    };

    const firstScan = window.setTimeout(detectAutofill, 700);
    const secondScan = window.setTimeout(detectAutofill, 1800);

    return () => {
      window.clearTimeout(firstScan);
      window.clearTimeout(secondScan);
    };
  }, [collectCurrentValues, isOpen, persistDraft, pushEvent]);

  useEffect(() => {
    if (!isOpen || !hasValues(formData)) {
      return;
    }

    if (saveTimeoutRef.current) {
      window.clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = window.setTimeout(() => {
      startTransition(() => {
        void persistDraft("typing");
      });
    }, 800);

    return () => {
      if (saveTimeoutRef.current) {
        window.clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [formData, isOpen, persistDraft]);

  const saveStatusLabel = useMemo(() => {
    switch (saveState) {
      case "saving":
        return "Saving draft lead";
      case "saved":
        return lastSavedAt ? `Draft synced ${formatTimestamp(lastSavedAt)}` : "Draft saved";
      case "error":
        return "Autosave failed. Activity continues tracking locally.";
      default:
        return "Form activity is being monitored.";
    }
  }, [lastSavedAt, saveState]);

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end bg-slate-950/55 p-3 backdrop-blur-sm sm:items-center sm:justify-center sm:p-6">
      <div className="glass-panel animate-rise relative w-full max-w-4xl overflow-hidden rounded-[32px] border border-white/12">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-10 rounded-full border border-white/10 bg-white/5 p-2 text-white/70 transition hover:border-cyan-300/35 hover:bg-cyan-300/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="grid gap-0 lg:grid-cols-[1.05fr_0.95fr]">
          <section className="border-b border-white/10 p-6 sm:p-8 lg:border-r lg:border-b-0">
            <span className="eyebrow">
              <ScanSearch className="h-4 w-4" />
              Interaction capture modal
            </span>
            <h2 className="section-title mt-5 text-3xl font-semibold text-white sm:text-4xl">
              Stay on the page and we still capture intent before submit.
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-7 text-white/65 sm:text-base">
              This demo listens for focus, typing, value changes, and likely browser autofill. Any populated field can be stored as a draft lead without waiting for a traditional submit.
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="glass-soft rounded-3xl p-4">
                <p className="text-sm text-white/45">Autosave state</p>
                <p className="mt-2 font-semibold text-white">{saveStatusLabel}</p>
              </div>
              <div className="glass-soft rounded-3xl p-4">
                <p className="text-sm text-white/45">Session tracking</p>
                <p className="mt-2 font-semibold text-white">{Math.max(1, interactionCount)} observed field events</p>
              </div>
            </div>

            <div className="mt-6 space-y-3">
              {eventLog.map((entry, index) => (
                <div key={`${entry}-${index}`} className="glass-soft rounded-2xl px-4 py-3 text-sm text-white/70">
                  {entry}
                </div>
              ))}
            </div>
          </section>

          <section className="p-6 sm:p-8">
            <div className="grid gap-4 sm:grid-cols-2">
              {([
                { key: "name", label: "Name", type: "text", autoComplete: "name" },
                { key: "phone", label: "Phone number", type: "tel", autoComplete: "tel" },
                { key: "email", label: "Email", type: "email", autoComplete: "email" },
                { key: "city", label: "City", type: "text", autoComplete: "address-level2" },
              ] as Array<{ key: FormKey; label: string; type: string; autoComplete: string }>).map((field) => (
                <label key={field.key} className="space-y-2 text-sm text-white/65">
                  <span>{field.label}</span>
                  <input
                    ref={(element) => {
                      fieldRefs.current[field.key] = element;
                    }}
                    value={formData[field.key]}
                    type={field.type}
                    autoComplete={field.autoComplete}
                    onFocus={() => {
                      setFocusedFields((current) => Array.from(new Set([...current, field.key])));
                      setInteractionCount((current) => current + 1);
                      pushEvent(`${field.label} focused`);
                    }}
                    onChange={(event) => {
                      const nextValue = event.target.value;
                      setFormData((current) => ({
                        ...current,
                        [field.key]: nextValue,
                      }));
                      setInteractionCount((current) => current + 1);
                      pushEvent(`${field.label} changed`);

                      if (field.key === "phone" && nextValue.trim()) {
                        startTransition(() => {
                          void persistDraft("phone", {
                            ...formData,
                            phone: nextValue,
                          });
                        });
                      }
                    }}
                    className="w-full rounded-2xl border border-white/10 bg-white/4 px-4 py-3 text-white outline-none transition placeholder:text-white/25 focus:border-cyan-300/35 focus:bg-cyan-300/6"
                    placeholder={`Enter ${field.label.toLowerCase()}`}
                  />
                </label>
              ))}

              <label className="space-y-2 text-sm text-white/65 sm:col-span-2">
                <span>Interested service</span>
                <select
                  ref={(element) => {
                    fieldRefs.current.interestedService = element;
                  }}
                  value={formData.interestedService}
                  onFocus={() => {
                    setFocusedFields((current) => Array.from(new Set([...current, "interestedService"])));
                    setInteractionCount((current) => current + 1);
                    pushEvent("Interested service focused");
                  }}
                  onChange={(event) => {
                    setFormData((current) => ({
                      ...current,
                      interestedService: event.target.value,
                    }));
                    setInteractionCount((current) => current + 1);
                    pushEvent("Interested service changed");
                  }}
                  className="w-full rounded-2xl border border-white/10 bg-slate-950/65 px-4 py-3 text-white outline-none transition focus:border-cyan-300/35"
                >
                  <option value="" className="bg-slate-950">
                    Select a service
                  </option>
                  {services.map((service) => (
                    <option key={service} value={service} className="bg-slate-950">
                      {service}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3 text-sm text-white/60">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-2">
                {saveState === "saved" ? <CheckCircle2 className="h-4 w-4 text-emerald-300" /> : <CircleDashed className="h-4 w-4 text-cyan-300" />}
                {saveStatusLabel}
              </span>
              {autofillDetected ? (
                <span className="inline-flex items-center gap-2 rounded-full bg-amber-400/10 px-3 py-2 text-amber-200">
                  <ScanSearch className="h-4 w-4" />
                  Autofill behavior detected
                </span>
              ) : null}
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => {
                  startTransition(async () => {
                    try {
                      await fetchJson("/api/submit-lead", {
                        method: "POST",
                        body: JSON.stringify({
                          sessionId,
                          ...collectCurrentValues(),
                          ...getSessionSnapshot(sessionStartTime),
                          sessionStartTime,
                          interactionCount,
                          focusedFields,
                          autofillDetected,
                        }),
                      });
                      setSubmitMessage("Lead submitted. Dashboard now shows this record as a submitted lead.");
                      setSaveState("saved");
                      pushEvent("final submit captured");
                    } catch {
                      setSubmitMessage("Submit failed. Draft capture remains active.");
                    }
                  });
                }}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-cyan-300 px-5 py-3 font-semibold text-slate-950 transition hover:bg-cyan-200"
              >
                <Send className="h-4 w-4" />
                Submit lead
              </button>

              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-white/10 px-5 py-3 font-semibold text-white/75 transition hover:border-white/20 hover:bg-white/5"
              >
                Close demo
              </button>
            </div>

            {submitMessage ? <p className="mt-4 text-sm text-white/65">{submitMessage}</p> : null}
          </section>
        </div>
      </div>
    </div>
  );
}