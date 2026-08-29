"use client";

import { useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { saveWorkspace, type Workspace } from "@/lib/client/store";
import type { ParserStatus } from "@/lib/parse";
import { AlertIcon, UploadIcon } from "@/components/ui/icons";

const ACCEPT = ".pdf,.docx";
// Vercel Functions accept request bodies up to 4.5 MB. Leave headroom for
// multipart form data so the platform never replaces our JSON error response.
const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

async function readApiResponse(res: Response): Promise<Record<string, unknown> | null> {
  const contentType = res.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return null;
  try {
    return (await res.json()) as Record<string, unknown>;
  } catch {
    return null;
  }
}

function isParseResponse(
  data: Record<string, unknown> | null,
): data is Omit<Workspace, "filename"> {
  return Boolean(
    data &&
      typeof data.resume === "object" &&
      data.resume !== null &&
      typeof data.evaluation === "object" &&
      data.evaluation !== null &&
      (data.format === "pdf" || data.format === "docx"),
  );
}

function parserStatusFrom(data: Record<string, unknown>): ParserStatus | undefined {
  const parser = data.parser;
  if (!parser || typeof parser !== "object") return undefined;
  const value = parser as Record<string, unknown>;
  if (value.engine !== "llm" && value.engine !== "heuristic") return undefined;
  return {
    engine: value.engine,
    detail: typeof value.detail === "string" ? value.detail : undefined,
  };
}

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
      if (file.size > MAX_UPLOAD_BYTES) {
        setError("This file is too large. Please upload a PDF or DOCX smaller than 4 MB.");
        return;
      }
      setBusy(true);
      try {
        const form = new FormData();
        form.append("file", file);
        const res = await fetch("/api/parse", { method: "POST", body: form });
        const data = await readApiResponse(res);
        if (!res.ok) {
          const message = typeof data?.error === "string" ? data.error : null;
          setError(
            message ??
              (res.status === 413
                ? "This file is too large. Please upload a PDF or DOCX smaller than 4 MB."
                : `The server could not process this file (error ${res.status}). Please try again.`),
          );
          return;
        }
        if (!isParseResponse(data)) {
          setError("The server returned an invalid response. Please try again.");
          return;
        }
        saveWorkspace({
          resume: data.resume,
          evaluation: data.evaluation,
          format: data.format,
          filename: file.name,
          parser: parserStatusFrom(data),
        });
        router.push("/review");
      } catch {
        setError("The upload could not reach the server. Check your connection and try again.");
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
        disabled={busy}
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
        className={`group relative w-full cursor-pointer overflow-hidden rounded-2xl border border-dashed p-8 text-center transition-all duration-200 sm:p-10 ${
          dragging
            ? "border-signal bg-signal/[0.07] scale-[1.01]"
            : "border-line-2 bg-surface/60 hover:border-signal/60 hover:bg-surface-2/60"
        } disabled:cursor-wait`}
      >
        <div
          className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl border transition-colors ${
            dragging
              ? "border-signal/50 bg-signal/15 text-signal"
              : "border-line-2 bg-surface-2 text-ink-2 group-hover:border-signal/40 group-hover:text-signal"
          }`}
        >
          {busy ? (
            <span
              className="border-signal/25 border-t-signal h-6 w-6 animate-spin rounded-full border-2"
              aria-hidden="true"
            />
          ) : (
            <UploadIcon className="h-6 w-6" />
          )}
        </div>

        {busy ? (
          <>
            <p className="font-display text-ink text-lg font-medium">Analyzing your resume…</p>
            <p className="text-ink-3 mt-1.5 text-sm">
              Running every deterministic check, then drafting suggestions — a few seconds
            </p>
          </>
        ) : (
          <>
            <p className="font-display text-ink text-lg font-medium">
              Drop your resume here, or click to browse
            </p>
            <p className="text-ink-3 mt-1.5 font-mono text-xs tracking-wide">
              PDF or DOCX · max 4 MB · nothing is stored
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
        <p
          role="alert"
          className="border-bad/30 bg-bad/10 text-bad mt-4 flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm"
        >
          <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}
