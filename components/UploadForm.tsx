"use client";

import { useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { saveWorkspace } from "@/lib/client/store";

const ACCEPT = ".pdf,.docx";

export default function UploadForm() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = useCallback(
    async (file: File | undefined | null) => {
      if (!file) return;
      setError(null);
      const ext = file.name.split(".").pop()?.toLowerCase();
      if (ext !== "pdf" && ext !== "docx") {
        setError("Please upload a PDF or DOCX file.");
        return;
      }
      setBusy(true);
      try {
        const form = new FormData();
        form.append("file", file);
        const res = await fetch("/api/parse", { method: "POST", body: form });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Failed to parse the file.");
          return;
        }
        saveWorkspace({
          resume: data.resume,
          evaluation: data.evaluation,
          format: data.format,
          filename: file.name,
        });
        router.push("/review");
      } catch {
        setError("Something went wrong. Please try again.");
      } finally {
        setBusy(false);
      }
    },
    [router],
  );

  return (
    <div>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFile(e.dataTransfer.files?.[0]);
        }}
        className={`w-full rounded-2xl border-2 border-dashed p-12 text-center transition-colors ${
          dragging
            ? "border-blue-500 bg-blue-50"
            : "border-slate-300 bg-white hover:border-blue-400 hover:bg-slate-50"
        }`}
      >
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blue-100">
          <svg className="h-8 w-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
          </svg>
        </div>
        {busy ? (
          <>
            <p className="text-lg font-medium text-slate-700">Analyzing your resume…</p>
            <p className="mt-2 text-sm text-slate-500">
              Your local AI model is scoring it and writing suggestions — may take a few seconds
            </p>
          </>
        ) : (
          <>
            <p className="text-lg font-semibold text-slate-800">
              Drop your resume here or click to browse
            </p>
            <p className="mt-2 text-sm text-slate-500">
              PDF or DOCX · we’ll score it and suggest improvements
            </p>
          </>
        )}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
      {error ? (
        <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      ) : null}
    </div>
  );
}
