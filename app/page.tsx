import Link from "next/link";
import UploadForm from "@/components/UploadForm";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import Reveal from "@/components/site/Reveal";
import HeroScoreCard from "@/components/site/HeroScoreCard";
import { TEMPLATE_META } from "@/lib/templates/meta";
import {
  ArrowRightIcon,
  CheckIcon,
  DownloadIcon,
  GaugeIcon,
  LayersIcon,
  LockIcon,
  ShieldCheckIcon,
  SparkIcon,
  TargetIcon,
  XIcon,
} from "@/components/ui/icons";

const STATS = [
  { value: "0", label: "Score variance across runs" },
  { value: "6", label: "Export templates" },
  { value: "6", label: "Typefaces" },
  { value: "0", label: "Resumes stored on our servers" },
];

const STEPS = [
  {
    n: "01",
    title: "Ingest",
    body: "Drop a PDF or DOCX. It is parsed into structured sections — experience, projects, education, skills, and anything else your resume happens to have.",
  },
  {
    n: "02",
    title: "Audit",
    body: "Every measurable property is checked and scored. You see the checklist that produced the number, not just the number.",
  },
  {
    n: "03",
    title: "Rewrite & export",
    body: "Accept or dismiss each suggested edit inline, pick a template and typeface, then download as PDF or an editable DOCX.",
  },
];

const CAPABILITIES = [
  {
    icon: GaugeIcon,
    title: "A score you can audit",
    body: "The 0–100 rating is computed from deterministic checks — not an AI opinion. Same resume in, same score out, every time. Each category expands into the exact observations behind it.",
  },
  {
    icon: TargetIcon,
    title: "Match against a real posting",
    body: "Paste a job description and see which of its required skills your resume actually demonstrates — split into strong, weak, and missing, with the section each was found in.",
  },
  {
    icon: LayersIcon,
    title: "Six templates, six typefaces",
    body: "Minimal, Professional, Classic, Compact, Academic CV and Technical — each a genuinely different layout, not a colour swap. Pair any of them with a serif or sans face.",
  },
  {
    icon: DownloadIcon,
    title: "PDF and editable DOCX",
    body: "Export a print-ready PDF or a real Word document you can keep editing. Both are generated from the same structured data, so they never drift apart.",
  },
];

export default function Home() {
  return (
    <>
      <SiteHeader />

      <main className="flex-1">
        {/* ================================================================
            Hero
           ================================================================ */}
        <section className="signal-glow relative overflow-hidden">
          <div className="grid-backdrop pointer-events-none absolute inset-0" aria-hidden="true" />

          <div className="relative z-10 mx-auto w-full max-w-6xl px-5 pt-16 pb-20 sm:px-8 sm:pt-24 sm:pb-28">
            <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
              {/* Copy + CTA */}
              <div>
                <Reveal>
                  <span className="border-line-2 bg-surface-2/70 text-ink-2 inline-flex items-center gap-2 rounded-full border px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] uppercase">
                    <span className="bg-signal h-1.5 w-1.5 rounded-full" aria-hidden="true" />
                    Deterministic · not a black box
                  </span>
                </Reveal>

                <Reveal delay={80}>
                  <h1 className="font-display text-ink mt-6 text-[2.75rem] leading-[0.98] font-semibold tracking-[-0.035em] text-balance sm:text-6xl lg:text-[4.25rem]">
                    Your resume,
                    <br />
                    scored on{" "}
                    <span className="relative whitespace-nowrap">
                      <span className="relative z-10">evidence</span>
                      <span
                        className="bg-signal/25 absolute inset-x-0 bottom-1.5 z-0 h-3 -skew-x-6 sm:bottom-2.5 sm:h-4"
                        aria-hidden="true"
                      />
                    </span>
                    .
                  </h1>
                </Reveal>

                <Reveal delay={160}>
                  <p className="text-ink-2 mt-6 max-w-xl text-[15px] leading-relaxed sm:text-base">
                    Most resume checkers hand you a number and no reasoning. This one
                    shows its work: every point traces to a concrete, repeatable check,
                    and every AI-written rewrite is fact-checked against what your
                    resume actually says.
                  </p>
                </Reveal>

                <Reveal delay={240}>
                  <div className="mt-8">
                    <UploadForm />
                  </div>
                </Reveal>

                <Reveal delay={320}>
                  <ul className="text-ink-3 mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
                    {["No account needed", "Never stored server-side", "Free"].map((item) => (
                      <li key={item} className="flex items-center gap-1.5">
                        <CheckIcon className="text-signal h-3.5 w-3.5" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </Reveal>
              </div>

              {/* Live-looking output */}
              <Reveal delay={200} className="lg:pl-4">
                <HeroScoreCard />
              </Reveal>
            </div>
          </div>
        </section>

        {/* ================================================================
            Stat band
           ================================================================ */}
        <section className="border-line/70 border-y">
          <div className="mx-auto grid w-full max-w-6xl grid-cols-2 px-5 sm:px-8 lg:grid-cols-4">
            {STATS.map((stat, i) => (
              <Reveal
                key={stat.label}
                delay={i * 70}
                className={`border-line/70 py-7 sm:py-8 ${
                  i % 2 === 1 ? "border-l pl-6" : "pr-6"
                } ${i < 2 ? "border-b lg:border-b-0" : ""} ${i === 2 ? "lg:border-l lg:pl-6" : ""} ${
                  i === 0 ? "lg:pr-6" : ""
                }`}
              >
                <p className="font-display text-signal text-4xl font-semibold tracking-tight tabular-nums sm:text-5xl">
                  {stat.value}
                </p>
                <p className="text-ink-3 mt-2 text-xs leading-snug sm:text-[13px]">{stat.label}</p>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ================================================================
            How it works
           ================================================================ */}
        <section id="how" className="scroll-mt-20">
          <div className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
            <Reveal>
              <span className="mono-label">How it works</span>
              <h2 className="font-display text-ink mt-3 max-w-2xl text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl">
                Three steps between a draft and something you would actually send.
              </h2>
            </Reveal>

            <div className="mt-14 grid gap-px sm:grid-cols-3">
              {STEPS.map((step, i) => (
                <Reveal
                  key={step.n}
                  delay={i * 110}
                  className="border-line/70 relative border-t pt-6 sm:pr-8 sm:not-last:pr-10"
                >
                  <span className="bg-signal absolute -top-px left-0 h-px w-10" aria-hidden="true" />
                  <span className="text-ink-3 font-mono text-xs tracking-[0.14em]">{step.n}</span>
                  <h3 className="font-display text-ink mt-3 text-xl font-medium tracking-tight">
                    {step.title}
                  </h3>
                  <p className="text-ink-2 mt-2.5 text-sm leading-relaxed">{step.body}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ================================================================
            The guard — the single most differentiating feature
           ================================================================ */}
        <section className="border-line/70 border-y">
          <div className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
            <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
              <Reveal>
                <span className="mono-label">Anti-hallucination guard</span>
                <h2 className="font-display text-ink mt-3 text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl">
                  AI will invent a metric to make your bullet sound better.
                </h2>
                <p className="text-ink-2 mt-5 text-[15px] leading-relaxed">
                  Every proposed rewrite is diffed against your original text. If it
                  introduces a number, percentage or claim that appears nowhere in
                  your resume, it is flagged before you can accept it — because
                  walking into an interview behind a statistic you never earned is
                  worse than a plain bullet.
                </p>
                <Link
                  href="/review"
                  className="text-signal hover:text-ink group mt-7 inline-flex items-center gap-2 text-sm font-medium transition-colors"
                >
                  See it on your own resume
                  <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </Reveal>

              {/* Rewrite diff demo */}
              <Reveal delay={140}>
                <div className="edge-lit border-line bg-surface rounded-2xl border p-5 sm:p-6">
                  <span className="mono-label">Proposed rewrite</span>

                  <div className="mt-4 space-y-3">
                    <p className="text-ink-3 text-sm leading-relaxed line-through decoration-ink-3/50">
                      Responsible for improving the checkout flow.
                    </p>
                    <p className="text-ink text-sm leading-relaxed">
                      Rebuilt the checkout flow, cutting cart abandonment by{" "}
                      <mark className="bg-bad/20 text-bad rounded px-1 font-medium">34%</mark> across{" "}
                      <mark className="bg-bad/20 text-bad rounded px-1 font-medium">
                        2M monthly users
                      </mark>
                      .
                    </p>
                  </div>

                  <div className="border-bad/25 bg-bad/[0.07] mt-5 flex items-start gap-2.5 rounded-xl border p-3.5">
                    <XIcon className="text-bad mt-0.5 h-4 w-4 shrink-0" />
                    <div>
                      <p className="text-bad text-xs font-semibold">
                        Adds unverified claims: 34%, 2M monthly users
                      </p>
                      <p className="text-ink-3 mt-1 text-xs leading-relaxed">
                        Neither figure appears anywhere in your resume. Confirm both
                        are true before accepting.
                      </p>
                    </div>
                  </div>

                  <div className="border-good/25 bg-good/[0.07] mt-3 flex items-start gap-2.5 rounded-xl border p-3.5">
                    <ShieldCheckIcon className="text-good mt-0.5 h-4 w-4 shrink-0" />
                    <p className="text-good text-xs font-semibold">
                      Safe rewrite — no new facts introduced
                      <span className="text-ink-3 mt-1 block font-normal">
                        What a cleared suggestion looks like.
                      </span>
                    </p>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ================================================================
            Capabilities
           ================================================================ */}
        <section id="capabilities" className="scroll-mt-20">
          <div className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
            <Reveal>
              <span className="mono-label">Capabilities</span>
              <h2 className="font-display text-ink mt-3 max-w-2xl text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl">
                Everything between upload and offer.
              </h2>
            </Reveal>

            <div className="mt-14 grid gap-4 sm:grid-cols-2">
              {CAPABILITIES.map((cap, i) => {
                const Icon = cap.icon;
                return (
                  <Reveal
                    key={cap.title}
                    delay={i * 90}
                    className="border-line bg-surface/60 hover:border-line-2 hover:bg-surface group rounded-2xl border p-6 transition-colors sm:p-7"
                  >
                    <div className="border-line-2 bg-surface-2 text-ink-2 group-hover:border-signal/40 group-hover:text-signal flex h-10 w-10 items-center justify-center rounded-xl border transition-colors">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-display text-ink mt-5 text-lg font-medium tracking-tight">
                      {cap.title}
                    </h3>
                    <p className="text-ink-2 mt-2.5 text-sm leading-relaxed">{cap.body}</p>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* ================================================================
            Templates
           ================================================================ */}
        <section className="border-line/70 border-y">
          <div className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
            <Reveal>
              <span className="mono-label">Templates</span>
              <h2 className="font-display text-ink mt-3 max-w-2xl text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl">
                Six layouts, all built to survive a parser.
              </h2>
              <p className="text-ink-2 mt-4 max-w-2xl text-[15px] leading-relaxed">
                No columns an ATS will scramble, no decorative accents that read as
                noise to a recruiter. Just clean, restrained typesetting — switchable
                at any point without retyping a word.
              </p>
            </Reveal>

            <ul className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {TEMPLATE_META.map((t, i) => (
                <Reveal
                  as="li"
                  key={t.id}
                  delay={i * 60}
                  className="border-line bg-surface/60 hover:border-signal/40 hover:bg-surface group rounded-xl border p-5 transition-colors"
                >
                  {/* Miniature wireframe of the layout */}
                  <div className="bg-surface-2 border-line mb-4 flex h-20 items-start gap-1.5 overflow-hidden rounded-lg border p-3">
                    {t.id === "professional" ? (
                      <>
                        <div className="w-1/3 space-y-1.5">
                          <div className="bg-ink-3/50 h-1.5 rounded-full" />
                          <div className="bg-line-2 h-1 rounded-full" />
                          <div className="bg-line-2 h-1 w-4/5 rounded-full" />
                        </div>
                        <div className="flex-1 space-y-1.5">
                          <div className="bg-ink-3/60 h-2 w-2/3 rounded-full" />
                          <div className="bg-line-2 h-1 rounded-full" />
                          <div className="bg-line-2 h-1 rounded-full" />
                          <div className="bg-line-2 h-1 w-3/4 rounded-full" />
                        </div>
                      </>
                    ) : (
                      <div className="w-full space-y-1.5">
                        <div
                          className={`bg-ink-3/60 h-2 rounded-full ${
                            t.id === "classic" ? "mx-auto w-1/2" : "w-2/5"
                          }`}
                        />
                        <div className="bg-line-2 h-1 rounded-full" />
                        <div className="bg-line-2 h-1 rounded-full" />
                        <div className="bg-line-2 h-1 w-5/6 rounded-full" />
                        {t.id === "compact" || t.id === "technical" ? (
                          <>
                            <div className="bg-line-2 h-1 rounded-full" />
                            <div className="bg-line-2 h-1 w-2/3 rounded-full" />
                          </>
                        ) : null}
                      </div>
                    )}
                  </div>

                  <p className="font-display text-ink group-hover:text-signal text-[15px] font-medium tracking-tight transition-colors">
                    {t.name}
                  </p>
                  <p className="text-ink-3 mt-1.5 text-xs leading-relaxed">{t.description}</p>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>

        {/* ================================================================
            Privacy
           ================================================================ */}
        <section>
          <div className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
            <Reveal className="border-line bg-surface/60 edge-lit rounded-2xl border p-7 sm:p-10">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:gap-8">
                <div className="border-line-2 bg-surface-2 text-signal flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border">
                  <LockIcon className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-ink text-2xl font-semibold tracking-tight">
                    What happens to your resume
                  </h2>
                  <p className="text-ink-2 mt-3 max-w-3xl text-sm leading-relaxed">
                    Your file is processed in memory to produce the analysis and is
                    never written to our servers or a database. Your working copy
                    lives in your own browser session and disappears when you close
                    the tab. Resume text is sent to our AI provider for one purpose
                    only — generating the written suggestions. The score itself is
                    computed locally on our server and needs no AI at all.
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ================================================================
            Closing CTA
           ================================================================ */}
        <section className="border-line/70 border-t">
          <div className="mx-auto w-full max-w-6xl px-5 py-20 text-center sm:px-8 sm:py-28">
            <Reveal>
              <SparkIcon className="text-signal mx-auto h-7 w-7" />
              <h2 className="font-display text-ink mx-auto mt-6 max-w-2xl text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-5xl">
                Find out what a recruiter&rsquo;s filter sees.
              </h2>
              <p className="text-ink-2 mx-auto mt-5 max-w-lg text-[15px] leading-relaxed">
                One file, about ten seconds, no sign-up. You will get the score and
                the full list of checks behind it.
              </p>
              <div className="mx-auto mt-10 max-w-xl">
                <UploadForm />
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
