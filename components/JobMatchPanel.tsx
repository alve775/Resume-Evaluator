"use client";

import { useState } from "react";
import type { Resume } from "@/lib/types";
import { matchJobDescription, type MatchResult, type MatchTerm } from "@/lib/match/jd";
import { AlertIcon, CheckIcon, XIcon } from "@/components/ui/icons";

/** Tier colours the numeral only; the bar is a magnitude, so it uses the accent. */
const MATCH_TIERS = [
  { min: 75, text: "text-good" },
  { min: 50, text: "text-warn" },
  { min: 0, text: "text-bad" },
] as const;

const MAGNITUDE = "var(--color-signal)";

function tierFor(score: number) {
  return MATCH_TIERS.find((t) => score >= t.min) ?? MATCH_TIERS[MATCH_TIERS.length - 1];
}

const MARK: Record<MatchTerm["status"], { Icon: typeof CheckIcon; cls: string }> = {
  matched: { Icon: CheckIcon, cls: "text-good" },
  partial: { Icon: AlertIcon, cls: "text-warn" },
  missing: { Icon: XIcon, cls: "text-bad" },
};

function TermRow({ t }: { t: MatchTerm }) {
  const { Icon, cls } = MARK[t.status];
  return (
    <li className="flex items-baseline justify-between gap-2 py-1">
      <span className="flex min-w-0 items-baseline gap-2">
        <Icon className={`h-3 w-3 shrink-0 translate-y-0.5 ${cls}`} />
        <span className="text-ink-2 truncate">{t.term}</span>
      </span>
      {t.where ? (
        <span className="text-ink-3 shrink-0 font-mono text-[10px] tracking-wide">{t.where}</span>
      ) : null}
    </li>
  );
}

function TermGroup({
  title,
  cls,
  terms,
}: {
  title: string;
  cls: string;
  terms: MatchTerm[];
}) {
  if (terms.length === 0) return null;
  return (
    <div className="mt-3">
      <p className={`text-[11px] font-medium ${cls}`}>{title}</p>
      <ul className="mt-1 text-xs">
        {terms.map((t) => (
          <TermRow key={t.term} t={t} />
        ))}
      </ul>
    </div>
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
    <div className="border-line bg-surface rounded-lg border p-4">
      <h2 className="text-ink text-sm font-medium">Job Match</h2>
      <p className="text-ink-3 mt-2 mb-3 text-xs leading-relaxed">
        Paste a full job posting — its requirements and skills — to see which ones your
        resume actually demonstrates, not just the job title.
      </p>

      <textarea
        value={jd}
        onChange={(e) => setJd(e.target.value)}
        placeholder="Paste the full job description here…"
        aria-label="Job description"
        className="border-line-2 bg-surface-2 text-ink placeholder:text-ink-3 focus:border-signal min-h-24 w-full resize-y rounded-lg border px-2.5 py-1.5 text-[13px] transition-colors focus:outline-none"
      />

      <div className="mt-2 flex items-center justify-between">
        <button
          type="button"
          onClick={tryExample}
          className="text-signal hover:text-ink cursor-pointer text-xs font-medium transition-colors"
        >
          Try an example
        </button>
        <span className="text-ink-3 font-mono text-[10px] tabular-nums">
          {jd.trim() ? `${jd.trim().length} chars` : ""}
        </span>
      </div>

      <button
        type="button"
        onClick={() => match(jd)}
        disabled={!jd.trim()}
        className="bg-signal text-on-signal hover:bg-signal-dim mt-2.5 w-full cursor-pointer rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-35"
      >
        Match to this job
      </button>

      {result ? (
        result.total === 0 ? (
          <p className="border-warn/30 bg-warn/10 text-warn mt-4 rounded-lg border px-3 py-2.5 text-xs leading-relaxed">
            No skills from our vocabulary appeared in that text — it looks like a job
            title rather than a full posting. Paste the description with its
            requirements, or hit <span className="font-semibold">Try an example</span>.
          </p>
        ) : (
          <div className="mt-5">
            <div className="flex items-baseline justify-between">
              <span className="text-ink text-sm font-medium">Skills match</span>
              <span
                className={`text-xl font-semibold tabular-nums ${tierFor(result.score).text}`}
              >
                {result.score}
                <span className="text-ink-3 text-sm font-normal">/100</span>
              </span>
            </div>
            <div className="bg-surface-3 mt-2 h-1.5 overflow-hidden rounded-full">
              <div
                className="animate-bar h-full rounded-full"
                style={{
                  width: `${result.score}%`,
                  backgroundColor: MAGNITUDE,
                }}
              />
            </div>
            <p className="text-ink-3 mt-2 text-[11px] leading-relaxed">
              {result.matched.length} matched · {result.partial.length} partial ·{" "}
              {result.missing.length} missing — of {result.total} skills the posting asks
              for.
            </p>

            <TermGroup
              title="Missing — not found in your resume"
              cls="text-bad"
              terms={result.missing}
            />
            <TermGroup
              title="Weak — mentioned but not emphasized"
              cls="text-warn"
              terms={result.partial}
            />
            <TermGroup
              title="Strong — clearly demonstrated"
              cls="text-good"
              terms={result.matched}
            />
          </div>
        )
      ) : null}
    </div>
  );
}
