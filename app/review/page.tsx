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
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-6 py-24 text-center">
        <h1 className="text-2xl font-bold text-slate-900">No resume loaded yet</h1>
        <p className="mt-2 text-slate-600">Upload a resume to get started, or start over.</p>
        <div className="mt-6">
          <Link
            href="/"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Upload a resume
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-8">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/" className="text-sm text-slate-500 hover:text-slate-700">
            ← Back to upload
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            {resume.contact.name || "Your resume"}
          </h1>
          <p className="text-sm text-slate-500">
            Source: {workspace.filename} ({workspace.format.toUpperCase()})
          </p>
          {workspace.parser?.engine === "heuristic" ? (
            <p className="mt-2 max-w-2xl rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
              AI parsing was unavailable, so this used the basic parser. Check every section before exporting. {workspace.parser.detail}
            </p>
          ) : workspace.parser?.engine === "llm" ? (
            <p className="mt-1 text-xs text-emerald-700">Parsed with AI-assisted structure detection.</p>
          ) : null}
        </div>
        <button
          type="button"
          onClick={() => clearWorkspace()}
          className="text-sm text-slate-500 hover:text-slate-700"
        >
          Start over
        </button>
      </header>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-1">
          <ScorePanel evaluation={evaluation} />

          {/* Re-evaluate button */}
          <div>
            <button
              type="button"
              onClick={reEvaluate}
              disabled={evaluating}
              className={`w-full rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                dirty
                  ? "bg-blue-600 text-white hover:bg-blue-700"
                  : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
              } disabled:opacity-50`}
            >
              {evaluating ? "Re-evaluating..." : dirty ? "Re-evaluate (resume changed)" : "Re-evaluate"}
            </button>
            {evalError ? (
              <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{evalError}</p>
            ) : null}
          </div>

          {/* Template picker + export */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
              Template
            </h2>
            <div className="space-y-2">
              {TEMPLATE_META.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTemplateId(t.id)}
                  className={`w-full rounded-xl border p-3 text-left transition-colors ${
                    templateId === t.id
                      ? "border-blue-500 bg-blue-50"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <span className="font-semibold text-slate-800">{t.name}</span>
                  <span className="mt-1 block text-xs text-slate-500">{t.description}</span>
                </button>
              ))}
            </div>

            <div className="mt-4">
              <label htmlFor="font-select" className="mb-1 block text-xs font-medium text-slate-500">
                Font
              </label>
              <select
                id="font-select"
                value={fontId}
                onChange={(e) => setFontId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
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

            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => exportResume("pdf")}
                disabled={exporting !== null}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {exporting === "pdf" ? "..." : "Download PDF"}
              </button>
              <button
                type="button"
                onClick={() => exportResume("docx")}
                disabled={exporting !== null}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                {exporting === "docx" ? "..." : "Download DOCX"}
              </button>
            </div>
            {exportError ? (
              <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{exportError}</p>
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
          <div className="mb-4 flex gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setActiveTab("edit")}
              className={`flex-1 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                activeTab === "edit"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("preview")}
              className={`flex-1 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                activeTab === "preview"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              Preview
            </button>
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
  );
}
