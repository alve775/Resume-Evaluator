import type { Resume } from "@/lib/types";
import type { Evaluation } from "@/lib/evaluate/types";
import type { ParserStatus, UploadFormat } from "@/lib/parse";

const KEY = "resume-workspace-v1";

export interface Workspace {
  resume: Resume;
  evaluation: Evaluation;
  format: UploadFormat;
  filename: string;
  parser?: ParserStatus;
}

export function saveWorkspace(ws: Workspace): void {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(KEY, JSON.stringify(ws));
}

export function loadWorkspace(): Workspace | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as Workspace;
    if (!data.resume || !data.evaluation) return null;
    return data;
  } catch {
    return null;
  }
}

export function clearWorkspace(): void {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(KEY);
}
