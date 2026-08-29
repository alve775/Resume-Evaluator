"use client";

import { startTransition, useEffect, useState } from "react";
import Link from "next/link";
import { loadWorkspace, saveWorkspace, clearWorkspace } from "@/lib/client/store";
import type { Resume } from "@/lib/types";
import type { Evaluation, Suggestion } from "@/lib/evaluate/types";
import { applySuggestion } from "@/lib/evaluate/apply";
import { TEMPLATE_META } from "@/lib/templates/meta";
import { FONT_OPTIONS, DEFAULT_FONT_ID } from "@/lib/templates/fonts";
import ScorePanel from "@/components/ScorePanel";
import SuggestionsPanel, { type Resolution } from "@/components/SuggestionsPanel";
import ResumeEditor from "@/components/ResumeEditor";
import ResumePreview from "@/components/preview/ResumePreview";
import JobMatchPanel from "@/components/JobMatchPanel";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import {
  AlertIcon,
  ArrowRightIcon,
  DocumentIcon,
  DownloadIcon,
} from "@/components/ui/icons";

export default function ReviewPage() {
  const [workspace, setWorkspace] = useState<ReturnType<typeof loadWorkspace>>(null);
  const [resume, setResume] = useState<Resume | null>(null);
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [resolutions, setResolutions] = useState<Record<string, Resolution>>({});
  const [templateId, setTemplateId] = useState<string>("minimal");
  const [fontId, setFontId] = useState<string>(DEFAULT_FONT_ID);
  const [activeTab, setActiveTab] = useState<"edit" | "preview">("edit");
  const [exporting, setExporting] = useState<"pdf" | "docx" | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const [evaluating, setEvaluating] = useState(false);
  const [evalError, setEvalError] = useState<string | null>(null);
  // Tracks whether the resume has been edited since the last evaluation
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    const ws = loadWorkspace();
    if (ws) {
      startTransition(() => {
        setWorkspace(ws);
        setResume(ws.resume);
        setEvaluation(ws.evaluation);
      });
    }
  }, []);

  // Persist edits back to sessionStorage so refresh keeps changes.
  const updateResume = (next: Resume) => {
    setResume(next);
    setDirty(true);
    if (workspace) {
      const updated = { ...workspace, resume: next };
      setWorkspace(updated);
      saveWorkspace(updated);
    }
  };

  const handleAccept = (s: Suggestion) => {
    const nextResume = applySuggestion(resume as Resume, s);
    updateResume(nextResume);
    setResolutions((prev) => ({ ...prev, [s.id]: "accepted" }));
  };

  const handleReject = (id: string) => {
    setResolutions((prev) => ({ ...prev, [id]: "rejected" }));
  };

  const reEvaluate = async () => {
    if (!resume) return;
    setEvaluating(true);
    setEvalError(null);
    try {
      const res = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Re-evaluation failed.");
      }
      const data = await res.json();
      const newEval = data.evaluation as Evaluation;
      setEvaluation(newEval);
      setResolutions({}); // Clear old resolutions since suggestions are new
      setDirty(false);
      // Persist the new evaluation
      if (workspace) {
        const updated = { ...workspace, resume, evaluation: newEval };
        setWorkspace(updated);
        saveWorkspace(updated);
      }
    } catch (err) {
      setEvalError(err instanceof Error ? err.message : "Re-evaluation failed.");
    } finally {
      setEvaluating(false);
    }
  };

  const exportResume = async (format: "pdf" | "docx") => {
    if (!resume) return;
    setExporting(format);
    setExportError(null);
    try {
      const res = await fetch("/api/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume, templateId, format, fontId }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Export failed.");
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const cd = res.headers.get("Content-Disposition") || "";
      const m = cd.match(/filename="?([^"]+)"?/);
      a.download = m ? m[1] : `resume.${format}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setExportError(err instanceof Error ? err.message : "Export failed.");
    } finally {
      setExporting(null);
    }
  };

  if (!resume || !workspace || !evaluation) {
    return (
      <>
        <SiteHeader variant="app" />
        <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-6 py-24 text-center">
          <div className="border-line-2 bg-surface-2 text-ink-3 mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border">
            <DocumentIcon className="h-6 w-6" />
          </div>
          <h1 className="font-display text-ink text-2xl font-semibold tracking-tight">
            No resume loaded yet
          </h1>
          <p className="text-ink-2 mt-2 max-w-sm text-sm leading-relaxed">
            Your working copy lives in this browser session only — upload a resume to
            get started.
          </p>
          <Link
            href="/"
            className="bg-signal text-on-signal hover:bg-signal-dim mt-7 inline-flex cursor-pointer items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors"
          >
            Upload a resume
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </main>
        <SiteFooter />
      </>
    );
  }

  return (
    <>
      <SiteHeader variant="app" />
      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-8 sm:px-8">
        <header className="border-line/70 mb-8 flex flex-wrap items-end justify-between gap-4 border-b pb-6">
          <div className="min-w-0">
            <span className="mono-label">Reviewing</span>
            <h1 className="font-display text-ink mt-2 truncate text-3xl font-semibold tracking-tight">
              {resume.contact.name || "Your resume"}
            </h1>
            <p className="text-ink-3 mt-1.5 font-mono text-xs tracking-wide">
              {workspace.filename} · {workspace.format.toUpperCase()}
            </p>
          </div>
          <button
            type="button"
            onClick={() => clearWorkspace()}
            className="border-line-2 text-ink-2 hover:border-line-2 hover:bg-surface-2 hover:text-ink cursor-pointer rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors"
          >
            Start over
          </button>
        </header>

        {workspace.parser?.engine === "heuristic" ? (
          <p className="border-warn/30 bg-warn/10 text-warn mb-6 flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm leading-relaxed">
            <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              AI parsing was unavailable, so this used the basic parser. Check every
              section before exporting. {workspace.parser.detail}
            </span>
          </p>
        ) : null}

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-1">
          <ScorePanel evaluation={evaluation} />

          {/* Re-evaluate */}
          <div>
            <button
              type="button"
              onClick={reEvaluate}
              disabled={evaluating}
              className={`w-full cursor-pointer rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors disabled:cursor-wait disabled:opacity-50 ${
                dirty
                  ? "bg-signal text-on-signal hover:bg-signal-dim"
                  : "border-line-2 text-ink-2 hover:bg-surface-2 hover:text-ink border"
              }`}
            >
              {evaluating
                ? "Re-evaluating…"
                : dirty
                  ? "Re-evaluate — resume changed"
                  : "Re-evaluate"}
            </button>
            {evalError ? (
              <p
                role="alert"
                className="border-bad/30 bg-bad/10 text-bad mt-2 rounded-lg border px-3 py-2 text-xs"
              >
                {evalError}
              </p>
            ) : null}
          </div>

          {/* Template picker + export */}
          <div className="border-line bg-surface rounded-2xl border p-6">
            <h2 className="mono-label border-line/80 mb-4 border-b pb-3">Template</h2>
            <div className="space-y-2">
              {TEMPLATE_META.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={templateId === t.id}
                  onClick={() => setTemplateId(t.id)}
                  className={`w-full cursor-pointer rounded-xl border p-3 text-left transition-colors ${
                    templateId === t.id
                      ? "border-signal/60 bg-signal/[0.08]"
                      : "border-line bg-surface-2 hover:border-line-2 hover:bg-surface-3"
                  }`}
                >
                  <span
                    className={`text-sm font-medium ${
                      templateId === t.id ? "text-signal" : "text-ink"
                    }`}
                  >
                    {t.name}
                  </span>
                  <span className="text-ink-3 mt-1 block text-xs leading-relaxed">
                    {t.description}
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-5">
              <label
                htmlFor="font-select"
                className="text-ink-3 mb-1.5 block font-mono text-[10px] tracking-[0.12em] uppercase"
              >
                Font
              </label>
              <select
                id="font-select"
                value={fontId}
                onChange={(e) => setFontId(e.target.value)}
                className="border-line-2 bg-surface-2 text-ink focus:border-signal w-full cursor-pointer rounded-lg border px-3 py-2 text-sm transition-colors focus:outline-none"
              >
                <optgroup label="Serif">
                  {FONT_OPTIONS.filter((f) => f.category === "serif").map((f) => (
                    <option key={f.id} value={f.id}>{f.name}</option>
                  ))}
                </optgroup>
                <optgroup label="Sans-serif">
                  {FONT_OPTIONS.filter((f) => f.category === "sans").map((f) => (
                    <option key={f.id} value={f.id}>{f.name}</option>
                  ))}
                </optgroup>
              </select>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => exportResume("pdf")}
                disabled={exporting !== null}
                className="bg-signal text-on-signal hover:bg-signal-dim flex cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors disabled:cursor-wait disabled:opacity-50"
              >
                <DownloadIcon className="h-4 w-4" />
                {exporting === "pdf" ? "…" : "PDF"}
              </button>
              <button
                type="button"
                onClick={() => exportResume("docx")}
                disabled={exporting !== null}
                className="border-line-2 text-ink-2 hover:bg-surface-2 hover:text-ink flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors disabled:cursor-wait disabled:opacity-50"
              >
                <DownloadIcon className="h-4 w-4" />
                {exporting === "docx" ? "…" : "DOCX"}
              </button>
            </div>
            {exportError ? (
              <p
                role="alert"
                className="border-bad/30 bg-bad/10 text-bad mt-3 rounded-lg border px-3 py-2 text-xs"
              >
                {exportError}
              </p>
            ) : null}
          </div>

          <SuggestionsPanel
            suggestions={evaluation.suggestions}
            resolutions={resolutions}
            onAccept={handleAccept}
            onReject={handleReject}
          />

          <JobMatchPanel resume={resume} />
        </div>

          <div className="lg:col-span-2">
            {/* Tab bar */}
            <div
              role="tablist"
              aria-label="Resume view"
              className="border-line bg-surface mb-5 flex gap-1 rounded-xl border p-1"
            >
              {(["edit", "preview"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex-1 cursor-pointer rounded-lg px-4 py-2 text-sm font-medium capitalize transition-colors ${
                    activeTab === tab
                      ? "bg-surface-3 text-ink"
                      : "text-ink-3 hover:text-ink-2"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Tab content */}
            {activeTab === "edit" ? (
              <ResumeEditor resume={resume} onChange={updateResume} />
            ) : (
              <ResumePreview resume={resume} templateId={templateId} fontId={fontId} />
            )}
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
