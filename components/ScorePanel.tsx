import type { Evaluation, EvidenceItem } from "@/lib/evaluate/types";

function scoreColor(score: number): string {
  if (score >= 80) return "text-green-600";
  if (score >= 60) return "text-amber-600";
  return "text-red-600";
}

function ringColor(score: number): string {
  if (score >= 80) return "#16a34a";
  if (score >= 60) return "#d97706";
  return "#dc2626";
}

const STATUS_MARK: Record<EvidenceItem["status"], { icon: string; cls: string }> = {
  pass: { icon: "✓", cls: "text-green-600" },
  warn: { icon: "!", cls: "text-amber-600" },
  fail: { icon: "✕", cls: "text-red-600" },
};

const ENGINE_BADGE: Record<string, { label: string; cls: string; title: string }> = {
  hybrid: {
    label: "Rules + AI",
    cls: "bg-indigo-100 text-indigo-700",
    title: "Score computed from deterministic checks; notes & rewrites from an AI model",
  },
  llm: {
    label: "AI-powered",
    cls: "bg-indigo-100 text-indigo-700",
    title: "Scored by an AI model",
  },
  rules: {
    label: "Deterministic",
    cls: "bg-slate-100 text-slate-500",
    title: "Scored purely by deterministic checks (AI model unavailable)",
  },
};

export default function ScorePanel({ evaluation }: { evaluation: Evaluation }) {
  const { overall, categories } = evaluation;
  const r = 52;
  const c = 2 * Math.PI * r;
  const filled = (overall / 100) * c;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          ATS Readiness Score
        </h2>
        {(() => {
          const b = ENGINE_BADGE[evaluation.engine ?? "rules"] ?? ENGINE_BADGE.rules;
          return (
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${b.cls}`}
              title={b.title}
            >
              {b.label}
            </span>
          );
        })()}
      </div>
      <div className="flex items-center gap-6">
        <div className="relative h-32 w-32 shrink-0">
          <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
            <circle cx="60" cy="60" r={r} fill="none" stroke="#e2e8f0" strokeWidth="10" />
            <circle
              cx="60" cy="60" r={r} fill="none"
              stroke={ringColor(overall)} strokeWidth="10" strokeLinecap="round"
              strokeDasharray={`${filled} ${c - filled}`}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-3xl font-extrabold ${scoreColor(overall)}`}>{overall}</span>
            <span className="text-xs text-slate-500">/ 100</span>
          </div>
        </div>
        <div className="flex-1">
          <p className="text-sm text-slate-600">
            {overall >= 80
              ? "Looking strong — a few polish touches and you’re ready to apply."
              : overall >= 60
                ? "Solid foundation. Address the suggestions to stand out."
                : "Needs work. Review the suggestions below to improve your chances."}
          </p>
        </div>
      </div>

      <div className="mt-6 space-y-3">
        {categories.map((cat) => {
          const pct = Math.round(cat.score * 100);
          return (
            <div key={cat.id}>
              <div className="mb-1 flex items-center justify-between text-sm">
                <span className="font-medium text-slate-700">{cat.label}</span>
                <span className={`font-semibold ${scoreColor(pct)}`}>{pct}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${pct}%`, backgroundColor: ringColor(pct) }}
                />
              </div>
              {cat.evidence && cat.evidence.length > 0 ? (
                <ul className="mt-1.5 space-y-0.5 text-xs text-slate-500">
                  {cat.evidence.map((ev, i) => {
                    const mark = STATUS_MARK[ev.status];
                    return (
                      <li key={i} className="flex gap-1.5">
                        <span className={`font-bold ${mark.cls}`}>{mark.icon}</span>
                        <span>{ev.detail || ev.label}</span>
                      </li>
                    );
                  })}
                </ul>
              ) : cat.notes.length > 0 ? (
                <ul className="mt-1 list-inside list-disc text-xs text-slate-500">
                  {cat.notes.slice(0, 3).map((n, i) => (
                    <li key={i}>{n}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          );
        })}
      </div>

      <p className="mt-4 text-[11px] leading-relaxed text-slate-400">
        Each section score is computed from the deterministic checks above — the
        same input always produces the same score. Written suggestions are generated
        by an AI model.
      </p>
    </div>
  );
}
