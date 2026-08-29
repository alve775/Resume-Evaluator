"use client";

import type { Suggestion } from "@/lib/evaluate/types";
import { AlertIcon, CheckIcon, ShieldCheckIcon } from "@/components/ui/icons";

export type Resolution = "accepted" | "rejected";

const SEVERITY_STYLE: Record<string, { badge: string; dot: string; label: string }> = {
  error: {
    badge: "border-bad/30 bg-bad/10 text-bad",
    dot: "bg-bad",
    label: "Needs fixing",
  },
  warning: {
    badge: "border-warn/30 bg-warn/10 text-warn",
    dot: "bg-warn",
    label: "Should fix",
  },
  info: {
    badge: "border-line bg-surface-3 text-ink-2",
    dot: "bg-ink-3",
    label: "Suggestion",
  },
};

const SECTION_NAME: Record<string, string> = {
  contact: "Contact",
  summary: "Summary",
  experience: "Experience",
  education: "Education",
  projects: "Projects",
  skills: "Skills",
  general: "General",
};

interface Props {
  suggestions: Suggestion[];
  resolutions: Record<string, Resolution>;
  onAccept: (s: Suggestion) => void;
  onReject: (id: string) => void;
}

export default function SuggestionsPanel({
  suggestions,
  resolutions,
  onAccept,
  onReject,
}: Props) {
  const visible = suggestions;

  if (visible.length === 0) {
    return (
      <div className="border-line bg-surface rounded-lg border p-4">
        <h2 className="text-ink mb-3 text-sm font-medium">Suggestions</h2>
        <p className="text-good flex items-center gap-2 text-sm">
          <CheckIcon className="h-4 w-4" />
          No suggestions — this resume looks clean.
        </p>
      </div>
    );
  }

  const open = visible.filter((s) => !resolutions[s.id]).length;

  return (
    <div className="border-line bg-surface rounded-lg border p-4">
      <div className="border-line/80 mb-3 flex items-center justify-between border-b pb-2">
        <h2 className="text-ink text-sm font-medium">Suggestions</h2>
        <span className="text-ink-3 text-[11px] tabular-nums">
          {open} open / {visible.length}
        </span>
      </div>

      <div className="space-y-2">
        {visible.map((s) => {
          const style = SEVERITY_STYLE[s.severity] ?? SEVERITY_STYLE.info;
          const resolution = resolutions[s.id];
          return (
            <div
              key={s.id}
              className={`rounded-md border p-3 transition-colors ${
                resolution === "accepted"
                  ? "border-good/30 bg-good/[0.06]"
                  : resolution === "rejected"
                    ? "border-line bg-surface-2/50 opacity-50"
                    : "border-line bg-surface-2"
              }`}
            >
              <div className="flex items-start gap-3">
                <span
                  className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${style.dot}`}
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className={`rounded border px-1.5 py-0.5 text-[11px] ${style.badge}`}>
                      {style.label}
                    </span>
                    <span className="text-ink-3 text-[11px]">
                      {SECTION_NAME[s.section] ?? s.section}
                    </span>
                  </div>

                  <p className="text-ink mt-1.5 text-[13px] font-medium">{s.title}</p>
                  <p className="text-ink-2 mt-1 text-xs leading-relaxed">{s.reason}</p>

                  {s.original && s.proposed ? (
                    <div className="border-line bg-canvas/70 mt-2 space-y-1.5 rounded border p-2.5">
                      <p className="text-ink-3 decoration-ink-3/50 text-xs leading-relaxed line-through">
                        {s.original}
                      </p>
                      <p className="text-ink text-xs leading-relaxed">{s.proposed}</p>

                      {s.verification ? (
                        s.verification.status === "safe" ? (
                          <p className="text-good border-line/80 flex items-start gap-1.5 border-t pt-2 text-[11px] font-medium">
                            <ShieldCheckIcon className="mt-px h-3.5 w-3.5 shrink-0" />
                            Safe rewrite — no new facts introduced
                          </p>
                        ) : (
                          <p className="text-warn border-line/80 flex items-start gap-1.5 border-t pt-2 text-[11px] font-medium">
                            <AlertIcon className="mt-px h-3.5 w-3.5 shrink-0" />
                            <span>
                              Adds unverified{" "}
                              {s.verification.addedClaims.length === 1 ? "claim" : "claims"}:{" "}
                              <span className="font-semibold">
                                {s.verification.addedClaims.join(", ")}
                              </span>{" "}
                              — confirm this is true before accepting
                            </span>
                          </p>
                        )
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </div>

              {resolution ? (
                <p
                  className={`mt-3 pl-5 text-xs font-medium ${
                    resolution === "accepted" ? "text-good" : "text-ink-3"
                  }`}
                >
                  {resolution === "accepted"
                    ? s.proposed
                      ? "Applied to your resume"
                      : "Noted — edit manually in the editor"
                    : "Dismissed"}
                </p>
              ) : (
                <div className="mt-3 flex gap-2 pl-5">
                  <button
                    type="button"
                    onClick={() => onAccept(s)}
                    className="bg-signal text-on-signal hover:bg-signal-dim cursor-pointer rounded px-2.5 py-1 text-xs font-medium transition-colors"
                  >
                    {s.proposed ? "Accept fix" : "Got it"}
                  </button>
                  <button
                    type="button"
                    onClick={() => onReject(s.id)}
                    className="border-line-2 text-ink-2 hover:bg-surface-3 hover:text-ink cursor-pointer rounded border px-2.5 py-1 text-xs transition-colors"
                  >
                    Dismiss
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export { SECTION_NAME };
