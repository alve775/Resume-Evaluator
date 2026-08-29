import type { Evaluation, EvidenceItem } from "@/lib/evaluate/types";
import { AlertIcon, CheckIcon, XIcon } from "@/components/ui/icons";

const RADIUS = 52;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/**
 * Score tiers. Thresholds and the verdict copy live together so the boundary
 * and the sentence a user reads at that boundary can never drift apart.
 *
 * Ordered high → low; `tierFor` returns the first tier the score clears.
 *
 * Note the deliberate split: a tier colours the *numeral* only. Arcs and bars
 * always draw in the accent, because they encode a magnitude, not a state —
 * letting them swap hue by tier put four saturated colours on screen at once
 * and made the panel read as noise.
 */
const SCORE_TIERS = [
  {
    min: 80,
    text: "text-good",
    verdict: "Looking strong — a few polish touches and you're ready to apply.",
  },
  {
    min: 60,
    text: "text-warn",
    verdict: "Solid foundation. Work through the suggestions to stand out.",
  },
  {
    min: 0,
    text: "text-bad",
    verdict: "Needs work. The checks below show exactly what is costing you points.",
  },
] as const;

/** Magnitude colour — one hue for every arc and bar in the panel. */
const MAGNITUDE = "var(--color-signal)";

function tierFor(score: number) {
  return SCORE_TIERS.find((t) => score >= t.min) ?? SCORE_TIERS[SCORE_TIERS.length - 1];
}

const STATUS_MARK: Record<
  EvidenceItem["status"],
  { Icon: typeof CheckIcon; cls: string }
> = {
  pass: { Icon: CheckIcon, cls: "text-good" },
  warn: { Icon: AlertIcon, cls: "text-warn" },
  fail: { Icon: XIcon, cls: "text-bad" },
};

const ENGINE_BADGE: Record<string, { label: string; cls: string; title: string }> = {
  hybrid: {
    label: "Rules + AI",
    cls: "border-line bg-surface-2 text-ink-2",
    title: "Score computed from deterministic checks; notes & rewrites from an AI model",
  },
  llm: {
    label: "AI-powered",
    cls: "border-line bg-surface-2 text-ink-2",
    title: "Scored by an AI model",
  },
  rules: {
    label: "Deterministic",
    cls: "border-line bg-surface-2 text-ink-3",
    title: "Scored purely by deterministic checks (AI model unavailable)",
  },
};

export default function ScorePanel({ evaluation }: { evaluation: Evaluation }) {
  const { overall, categories } = evaluation;
  const tier = tierFor(overall);
  const offset = CIRCUMFERENCE * (1 - overall / 100);
  const badge = ENGINE_BADGE[evaluation.engine ?? "rules"] ?? ENGINE_BADGE.rules;

  return (
    <div className="border-line bg-surface rounded-lg border p-4">
      <div className="border-line/80 mb-4 flex items-center justify-between border-b pb-2">
        <h2 className="text-ink text-sm font-medium">ATS readiness</h2>
        <span
          className={`rounded border px-1.5 py-0.5 text-[11px] ${badge.cls}`}
          title={badge.title}
        >
          {badge.label}
        </span>
      </div>

      {/* Dial */}
      <div className="flex items-center gap-4">
        <div className="relative h-20 w-20 shrink-0">
          <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
            <circle
              cx="60"
              cy="60"
              r={RADIUS}
              fill="none"
              stroke="var(--color-surface-3)"
              strokeWidth="9"
            />
            <circle
              cx="60"
              cy="60"
              r={RADIUS}
              fill="none"
              stroke={MAGNITUDE}
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              className="animate-dial"
              style={
                {
                  "--dial-circumference": CIRCUMFERENCE,
                  "--dial-offset": offset,
                } as React.CSSProperties
              }
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-2xl leading-none font-semibold tabular-nums ${tier.text}`}>
              {overall}
            </span>
            <span className="text-ink-3 mt-0.5 text-[10px]">/ 100</span>
          </div>
        </div>
        <p className="text-ink-2 flex-1 text-[13px] leading-relaxed">{tier.verdict}</p>
      </div>

      {/* Categories + the evidence behind each */}
      <div className="mt-5 space-y-4">
        {categories.map((cat, i) => {
          const pct = Math.round(cat.score * 100);
          const catTier = tierFor(pct);
          return (
            <div key={cat.id}>
              <div className="mb-1.5 flex items-baseline justify-between gap-2">
                <span className="text-ink text-[13px]">{cat.label}</span>
                <span className={`text-xs tabular-nums ${catTier.text}`}>{pct}</span>
              </div>
              <div className="bg-surface-3 h-1.5 overflow-hidden rounded-full">
                <div
                  className="animate-bar h-full rounded-full"
                  style={
                    {
                      width: `${pct}%`,
                      backgroundColor: MAGNITUDE,
                      "--reveal-delay": `${150 + i * 90}ms`,
                    } as React.CSSProperties
                  }
                />
              </div>

              {cat.evidence && cat.evidence.length > 0 ? (
                <ul className="mt-2.5 space-y-1.5">
                  {cat.evidence.map((ev, j) => {
                    const { Icon, cls } = STATUS_MARK[ev.status];
                    return (
                      <li key={j} className="flex items-start gap-2">
                        <Icon className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${cls}`} />
                        <span className="text-ink-3 text-xs leading-snug">
                          {ev.detail || ev.label}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              ) : cat.notes.length > 0 ? (
                <ul className="mt-2 space-y-1">
                  {cat.notes.slice(0, 3).map((n, j) => (
                    <li key={j} className="text-ink-3 flex items-start gap-2 text-xs leading-snug">
                      <span className="text-ink-3/60 mt-1.5 h-1 w-1 shrink-0 rounded-full bg-current" />
                      {n}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          );
        })}
      </div>

      <p className="border-line/80 text-ink-3 mt-5 border-t pt-3 text-[11px] leading-relaxed">
        Each section score is computed from the deterministic checks above — the same
        input always produces the same score. Written suggestions are generated by an
        AI model.
      </p>
    </div>
  );
}
