import Link from "next/link";

/** Diamond mark — a document rotated 45°, echoing the "sheet of paper" idea. */
function Mark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <rect
        x="4.7"
        y="4.7"
        width="14.6"
        height="14.6"
        rx="3"
        transform="rotate(45 12 12)"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path d="M12 7.6v8.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M9.2 12h5.6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export default function SiteHeader({
  /** The review page shows a "Back to upload" affordance instead of nav links. */
  variant = "landing",
}: {
  variant?: "landing" | "app";
}) {
  return (
    <header className="border-line/70 bg-canvas/80 sticky top-0 z-50 border-b backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link
          href="/"
          className="group flex items-center gap-2.5"
          aria-label="Resume Evaluator — home"
        >
          <Mark className="text-signal h-6 w-6 transition-transform duration-300 group-hover:rotate-90" />
          <span className="font-display text-ink text-[15px] font-semibold tracking-tight">
            Resume Evaluator
          </span>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2">
          {variant === "landing" ? (
            <>
              <a
                href="#how"
                className="text-ink-2 hover:text-ink hidden rounded-lg px-3 py-2 text-sm transition-colors sm:block"
              >
                How it works
              </a>
              <a
                href="#capabilities"
                className="text-ink-2 hover:text-ink hidden rounded-lg px-3 py-2 text-sm transition-colors sm:block"
              >
                Capabilities
              </a>
            </>
          ) : null}
          <Link
            href="/review"
            className="border-line bg-surface-2 text-ink hover:border-line-2 hover:bg-surface-3 cursor-pointer rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors"
          >
            My resume
          </Link>
        </nav>
      </div>
    </header>
  );
}
