"use client";

import type { Suggestion } from "@/lib/evaluate/types";

export type Resolution = "accepted" | "rejected";

const SEVERITY_STYLE: Record<string, { badge: string; dot: string; label: string }> = {
  error: {
    badge: "bg-red-100 text-red-700",
    dot: "bg-red-500",
    label: "Needs fixing",
  },
  warning: {
    badge: "bg-amber-100 text-amber-700",
    dot: "bg-amber-500",
    label: "Should fix",
  },
  info: {
    badge: "bg-blue-100 text-blue-700",
    dot: "bg-blue-500",
    label: "Suggestions",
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

export default function SuggestionsPanel({ suggestions, resolutions, onAccept, onReject }: Props) {
  const visible = suggestions;
  if (visible.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
          Suggestions
        </h2>
        <p className="text-sm text-green-600">No suggestions — this resume looks clean!</p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6">
      <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-500">
        Suggestions
      </h2>
      <div className="space-y-3">
        {visible.map((s) => {
          const style = SEVERITY_STYLE[s.severity] ?? SEVERITY_STYLE.info;
          const resolution = resolutions[s.id];
          return (
            <div
              key={s.id}
              className={`rounded-xl border p-4 ${
                resolution === "accepted"
                  ? "border-green-300 bg-green-50"
                  : resolution === "rejected"
                    ? "border-slate-200 bg-slate-50 opacity-60"
                    : "border-slate-200 bg-slate-50"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${style.dot}`} />
                  <div>
                    <p className="font-medium text-slate-800">
                      <span className="mr-2 inline-block rounded px-1.5 py-0.5 text-xs font-semibold uppercase tracking-wide">
                        {style.label}
                      </span>
                      {s.title}
                    </p>
                    <p className="mt-1 text-sm text-slate-600">{s.reason}</p>
                    {s.original && s.proposed ? (
                      <div className="mt-2 space-y-1 rounded bg-white p-2 text-xs">
                        <p className="text-red-600 line-through">{s.original}</p>
                        <p className="text-green-700">{s.proposed}</p>
                        {s.verification ? (
                          s.verification.status === "safe" ? (
                            <p className="flex items-center gap-1 pt-1 text-[11px] font-medium text-green-600">
                              <span>🛡️</span> Safe rewrite — no new facts introduced
                            </p>
                          ) : (
                            <p className="pt-1 text-[11px] font-medium text-amber-600">
                              ⚠ Adds unverified {s.verification.addedClaims.length === 1 ? "claim" : "claims"}:{" "}
                              <span className="font-semibold">{s.verification.addedClaims.join(", ")}</span>
                              {" "}— confirm this is true before accepting
                            </p>
                          )
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
              {resolution ? (
                <p className={`mt-2 text-xs font-medium ${
                  resolution === "accepted" ? "text-green-600" : "text-slate-400"
                }`}>
                  {resolution === "accepted"
                    ? s.proposed
                      ? "Applied to your resume"
                      : "Noted — edit manually in the editor"
                    : "Dismissed"}
                </p>
              ) : (
                <div className="mt-3 flex gap-2">
                  {s.proposed ? (
                    <button
                      type="button"
                      onClick={() => onAccept(s)}
                      className="rounded-lg bg-green-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-green-700"
                    >
                      Accept fix
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onAccept(s)}
                      className="rounded-lg border border-green-300 bg-green-50 px-3 py-1.5 text-sm font-medium text-green-700 hover:bg-green-100"
                    >
                      Got it
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onReject(s.id)}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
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
