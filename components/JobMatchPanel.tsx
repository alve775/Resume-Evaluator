"use client";

import { useState } from "react";
import type { Resume } from "@/lib/types";
import { matchJobDescription, type MatchResult, type MatchTerm } from "@/lib/match/jd";

function scoreColor(s: number): string {
  if (s >= 75) return "text-green-600";
  if (s >= 50) return "text-amber-600";
  return "text-red-600";
}

const MARK: Record<MatchTerm["status"], { icon: string; cls: string }> = {
  matched: { icon: "✓", cls: "text-green-600" },
  partial: { icon: "△", cls: "text-amber-600" },
  missing: { icon: "✕", cls: "text-red-600" },
};

function TermRow({ t }: { t: MatchTerm }) {
  const m = MARK[t.status];
  return (
    <li className="flex items-baseline justify-between gap-2 py-0.5">
      <span className="flex items-baseline gap-1.5">
        <span className={`font-bold ${m.cls}`}>{m.icon}</span>
        <span className="text-slate-700">{t.term}</span>
      </span>
      {t.where ? <span className="text-[11px] text-slate-400">{t.where}</span> : null}
    </li>
  );
}

const SAMPLE_JD =
  "Software Engineer, backend team. Requirements: 3+ years with Python or Node.js, strong SQL and PostgreSQL, experience building REST APIs and working with Docker. Familiarity with AWS, Kubernetes, and CI/CD pipelines. Bonus: React, TypeScript, and machine learning. Strong communication and problem-solving skills.";

export default function JobMatchPanel({ resume }: { resume: Resume }) {
  const [jd, setJd] = useState("");
  const [result, setResult] = useState<MatchResult | null>(null);

  const match = (text: string) =>
    setResult(text.trim() ? matchJobDescription(resume, text) : null);

  const tryExample = () => {
    setJd(SAMPLE_JD);
    match(SAMPLE_JD);
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6">
      <h2 className="mb-1 text-sm font-semibold uppercase tracking-wide text-slate-500">
        Job Match
      </h2>
      <p className="mb-3 text-xs text-slate-500">
        Paste a full job posting (its requirements and skills) to see which ones your
        resume demonstrates — not just the job title.
      </p>
      <textarea
        value={jd}
        onChange={(e) => setJd(e.target.value)}
        placeholder="Paste the full job description here…"
        className="min-h-24 w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
      />
      <div className="mt-2 flex items-center justify-between">
        <button
          type="button"
          onClick={tryExample}
          className="text-xs font-medium text-blue-600 hover:text-blue-700"
        >
          Try an example
        </button>
        <span className="text-[11px] text-slate-400">{jd.trim() ? `${jd.trim().length} chars` : ""}</span>
      </div>
      <button
        type="button"
        onClick={() => match(jd)}
        disabled={!jd.trim()}
        className="mt-2 w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
      >
        Match to this job
      </button>

      {result ? (
        result.total === 0 ? (
          <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
            No skills from our vocabulary appeared in that text — it looks like a job
            title rather than a full posting. Paste the description with its
            requirements/skills, or hit <span className="font-semibold">Try an example</span>.
          </p>
        ) : (
          <div className="mt-4">
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-medium text-slate-700">Skills match</span>
              <span className={`text-2xl font-extrabold ${scoreColor(result.score)}`}>
                {result.score}
                <span className="text-sm font-semibold text-slate-400">/100</span>
              </span>
            </div>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${result.score}%`,
                  backgroundColor: result.score >= 75 ? "#16a34a" : result.score >= 50 ? "#d97706" : "#dc2626",
                }}
              />
            </div>
            <p className="mt-1 text-[11px] text-slate-400">
              {result.matched.length} matched · {result.partial.length} partial · {result.missing.length} missing
              &nbsp;— of {result.total} skills the posting asks for.
            </p>

            {result.missing.length > 0 && (
              <div className="mt-3">
                <p className="text-xs font-semibold text-red-600">Missing — not found in your resume</p>
                <ul className="mt-1 text-xs">
                  {result.missing.map((t) => <TermRow key={t.term} t={t} />)}
                </ul>
              </div>
            )}
            {result.partial.length > 0 && (
              <div className="mt-3">
                <p className="text-xs font-semibold text-amber-600">Weak — mentioned but not emphasized</p>
                <ul className="mt-1 text-xs">
                  {result.partial.map((t) => <TermRow key={t.term} t={t} />)}
                </ul>
              </div>
            )}
            {result.matched.length > 0 && (
              <div className="mt-3">
                <p className="text-xs font-semibold text-green-600">Strong — clearly demonstrated</p>
                <ul className="mt-1 text-xs">
                  {result.matched.map((t) => <TermRow key={t.term} t={t} />)}
                </ul>
              </div>
            )}
          </div>
        )
      ) : null}
    </div>
  );
}
