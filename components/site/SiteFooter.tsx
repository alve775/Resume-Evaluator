import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="border-line/70 mt-auto border-t">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div>
          <p className="font-display text-ink text-sm font-semibold tracking-tight">
            Resume Evaluator
          </p>
          <p className="text-ink-3 mt-1 max-w-md text-xs leading-relaxed">
            A deterministic ATS score, an anti-hallucination guard on every rewrite,
            and six export templates. Nothing is stored on our servers.
          </p>
        </div>
        <nav className="flex items-center gap-5 text-xs">
          <Link href="/" className="text-ink-3 hover:text-ink transition-colors">
            Home
          </Link>
          <Link href="/review" className="text-ink-3 hover:text-ink transition-colors">
            My resume
          </Link>
          <span className="mono-label">v0.1</span>
        </nav>
      </div>
    </footer>
  );
}
