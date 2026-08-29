import { AlertIcon, CheckIcon } from "@/components/ui/icons";

/**
 * Static showcase of a real evaluation result, used as the hero visual.
 *
 * Deliberately mirrors the live <ScorePanel> so the landing page promises
 * exactly what the app delivers. The arc and bars animate via CSS keyframes
 * (no JS, no client boundary) driven by custom properties set inline.
 */

const RADIUS = 54;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const SCORE = 82;

const CATEGORIES = [
  { label: "Contact", value: 100 },
  { label: "Impact & metrics", value: 74 },
  { label: "Skills coverage", value: 88 },
  { label: "Formatting", value: 66 },
];

const EVIDENCE = [
  { status: "pass", text: "Email, phone and location all present" },
  { status: "pass", text: "9 of 12 bullets open with a strong action verb" },
  { status: "warn", text: "4 bullets carry no measurable outcome" },
  { status: "pass", text: "No tables or text boxes — parses cleanly" },
] as const;

function barColor(value: number): string {
  if (value >= 80) return "var(--color-good)";
  if (value >= 60) return "var(--color-warn)";
  return "var(--color-bad)";
}

export default function HeroScoreCard() {
  const offset = CIRCUMFERENCE * (1 - SCORE / 100);

  return (
    <div className="edge-lit border-line bg-surface/90 relative overflow-hidden rounded-2xl border p-6 shadow-2xl shadow-black/40 backdrop-blur-sm sm:p-7">
      {/* Header */}
      <div className="border-line/80 mb-6 flex items-center justify-between border-b pb-4">
        <span className="mono-label">ATS Readiness</span>
        <span className="border-line-2 bg-surface-2 text-ink-2 rounded-full border px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] uppercase">
          Rules + AI
        </span>
      </div>

      {/* Dial */}
      <div className="flex items-center gap-6">
        <div className="relative h-[132px] w-[132px] shrink-0">
          <svg viewBox="0 0 132 132" className="h-full w-full -rotate-90">
            <circle
              cx="66"
              cy="66"
              r={RADIUS}
              fill="none"
              stroke="var(--color-surface-3)"
              strokeWidth="9"
            />
            <circle
              cx="66"
              cy="66"
              r={RADIUS}
              fill="none"
              stroke="var(--color-signal)"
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
            <span className="font-display text-ink text-[42px] leading-none font-semibold tracking-tight tabular-nums">
              {SCORE}
            </span>
            <span className="text-ink-3 mt-1 font-mono text-[10px] tracking-widest">/ 100</span>
          </div>
        </div>

        <div className="min-w-0 flex-1 space-y-3">
          {CATEGORIES.map((cat, i) => (
            <div key={cat.label}>
              <div className="mb-1.5 flex items-baseline justify-between gap-2">
                <span className="text-ink-2 truncate text-xs">{cat.label}</span>
                <span className="text-ink font-mono text-xs tabular-nums">{cat.value}</span>
              </div>
              <div className="bg-surface-3 h-1.5 overflow-hidden rounded-full">
                <div
                  className="animate-bar h-full rounded-full"
                  style={
                    {
                      width: `${cat.value}%`,
                      backgroundColor: barColor(cat.value),
                      "--reveal-delay": `${300 + i * 110}ms`,
                    } as React.CSSProperties
                  }
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Evidence — the part that makes the number auditable */}
      <ul className="border-line/80 mt-6 space-y-2.5 border-t pt-5">
        {EVIDENCE.map((item) => (
          <li key={item.text} className="flex items-start gap-2.5">
            {item.status === "pass" ? (
              <CheckIcon className="text-good mt-px h-3.5 w-3.5 shrink-0" />
            ) : (
              <AlertIcon className="text-warn mt-px h-3.5 w-3.5 shrink-0" />
            )}
            <span className="text-ink-2 text-[13px] leading-snug">{item.text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
