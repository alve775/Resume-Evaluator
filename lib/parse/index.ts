import type { Resume } from "@/lib/types";
import { extractDocx } from "./docx";
import { extractPdf } from "./pdf";
import { structureResume } from "./structure";
import { structureResumeWithLLM } from "./llm";

/**
 * Drop page furniture that text extraction commonly drags in — standalone
 * page-number lines like "1 of 1", "Page 2", "- 3 -". Helps both structuring
 * paths avoid treating footers as resume content.
 */
function stripPageFurniture(text: string): string {
  return text
    .split(/\r?\n/)
    .filter((line) => {
      const l = line.trim();
      if (!l) return true; // keep blank lines (paragraph breaks)
      return !/^(?:page\s+)?\d{1,3}(?:\s+of\s+\d{1,3})?$/i.test(l) &&
        !/^[-–—]\s*\d{1,3}\s*[-–—]$/.test(l);
    })
    .join("\n");
}

export type UploadFormat = "pdf" | "docx";
export type ParserEngine = "llm" | "heuristic";

export interface ParserStatus {
  engine: ParserEngine;
  /** Safe status text for the user; never includes the resume or credentials. */
  detail?: string;
}

export function detectFormat(
  filename: string,
  mimeType?: string,
): UploadFormat | null {
  const ext = filename.split(".").pop()?.toLowerCase();
  const mime = (mimeType || "").toLowerCase();
  if (ext === "pdf" || mime === "application/pdf") return "pdf";
  if (
    ext === "docx" ||
    mime ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    return "docx";
  }
  return null;
}

export interface ParseResult {
  text: string;
  resume: Resume;
  format: UploadFormat;
  parser: ParserStatus;
}

/**
 * Orchestrates parsing: extract text from the uploaded file, then map it into
 * the canonical structured Resume via the LLM, with a clearly identified
 * heuristic fallback when the LLM is unavailable.
 */
export async function parseResumeFile(
  buffer: Buffer,
  filename: string,
  mimeType?: string,
): Promise<ParseResult> {
  const format = detectFormat(filename, mimeType);
  if (!format) {
    throw new Error(
      "Unsupported file type. Please upload a PDF or DOCX file.",
    );
  }

  const rawText =
    format === "pdf" ? await extractPdf(buffer) : await extractDocx(buffer);

  if (!rawText.trim()) {
    throw new Error(
      "We couldn't read any text from this file. It may be a scanned image — try a PDF/DOCX with selectable text.",
    );
  }

  const text = stripPageFurniture(rawText);

  // Prefer the LLM to structure the resume — it understands arbitrary/compound
  // section headings and won't spill one section into another. Fall back to the
  // heuristic regex parser when the LLM is unavailable or returns nothing usable.
  const llmResult = await structureResumeWithLLM(text);
  if (llmResult.resume) {
    return { text, resume: llmResult.resume, format, parser: { engine: "llm" } };
  }

  return {
    text,
    resume: structureResume(text),
    format,
    parser: {
      engine: "heuristic",
      detail: llmResult.detail ?? "The AI parser was unavailable.",
    },
  };
}
