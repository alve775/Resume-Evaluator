import Link from "next/link";
import UploadForm from "@/components/UploadForm";

const FEATURES = [
  {
    title: "Explainable ATS Score",
    desc: "A 0–100 score computed from transparent, deterministic checks — every point traces to a concrete observation, not a black-box guess.",
  },
  {
    title: "Smart Suggestions",
    desc: "Actionable, tracked-change-style edits you can accept or reject right in the editable preview.",
  },
  {
    title: "Template Export",
    desc: "Choose a layout and download a polished resume as PDF or editable DOCX.",
  },
];

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-6 py-12">
      <header className="mb-10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 font-bold text-white">R</span>
          <span className="text-lg font-semibold text-slate-800">Resume Evaluator</span>
        </div>
        <nav className="flex items-center gap-4 text-sm text-slate-600">
          <Link href="/" className="hover:text-slate-900">Home</Link>
          <Link href="/review" className="hover:text-slate-900">My resume</Link>
        </nav>
      </header>

      <section className="mb-12 text-center">
        <h1 className="mx-auto max-w-3xl text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
          Evaluate your resume. Fix it. Export it beautifully.
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600">
          Upload your resume and get an instant recruiter-readiness score with
          concrete suggestions — then reshape it into a clean, professional template
          and download as PDF or DOCX.
        </p>
      </section>

      <section className="mb-12">
        <UploadForm />
        <p className="mx-auto mt-4 max-w-2xl text-center text-xs text-slate-400">
          Your resume is processed in memory to generate your analysis and is never
          saved on our servers. Resume text is sent to our AI provider only to
          produce the written suggestions.
        </p>
      </section>

      <section className="grid gap-6 sm:grid-cols-3">
        {FEATURES.map((f) => (
          <div key={f.title} className="rounded-2xl border border-slate-200 bg-white p-6">
            <h3 className="mb-2 font-semibold text-slate-900">{f.title}</h3>
            <p className="text-sm text-slate-600">{f.desc}</p>
          </div>
        ))}
      </section>
    </main>
  );
}
