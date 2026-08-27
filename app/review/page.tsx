"use client";

import { startTransition, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { loadWorkspace, saveWorkspace, clearWorkspace } from "@/lib/client/store";
import type { Resume } from "@/lib/types";
import type { Suggestion } from "@/lib/evaluate/types";
import { applySuggestion } from "@/lib/evaluate/apply";
import { TEMPLATE_META } from "@/lib/templates/meta";
import ScorePanel from "@/components/ScorePanel";
import SuggestionsPanel, { type Resolution } from "@/components/SuggestionsPanel";
import ResumeEditor from "@/components/ResumeEditor";

export default function ReviewPage() {
  const [workspace, setWorkspace] = useState<ReturnType<typeof loadWorkspace>>(null);
  const [resume, setResume] = useState<Resume | null>(null);
  const [resolutions, setResolutions] = useState<Record<string, Resolution>>({});
  const [templateId, setTemplateId] = useState<string>("minimal");
  const [exporting, setExporting] = useState<"pdf" | "docx" | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);

  useEffect(() => {
    const ws = loadWorkspace();
    if (ws) {
      // sessionStorage is only available after hydration. Mark this as a
      // non-urgent transition so it cannot block the initial review page.
      startTransition(() => {
        setWorkspace(ws);
        setResume(ws.resume);
      });
    }
  }, []);

  const evaluation = useMemo(() => workspace?.evaluation ?? null, [workspace]);

  // Persist edits back to sessionStorage so refresh keeps changes.
  const updateResume = (next: Resume) => {
    setResume(next);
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

  const exportResume = async (format: "pdf" | "docx") => {
    if (!resume) return;
    setExporting(format);
    setExportError(null);
    try {
      const res = await fetch("/api/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume, templateId, format }),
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
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => exportResume("pdf")}
                disabled={exporting !== null}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {exporting === "pdf" ? "…" : "Download PDF"}
              </button>
              <button
                type="button"
                onClick={() => exportResume("docx")}
                disabled={exporting !== null}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                {exporting === "docx" ? "…" : "Download DOCX"}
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
        </div>

        <div className="lg:col-span-2">
          <ResumeEditor resume={resume} onChange={updateResume} />
        </div>
      </div>
    </main>
  );
}
