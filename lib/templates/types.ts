import type { ReactElement } from "react";
import type { Resume } from "@/lib/types";
import type { Document } from "docx";
import type { PdfFontPair } from "./fonts";

/**
 * A renderable resume template. Each template must be able to render the same
 * canonical Resume to both PDF (via @react-pdf/renderer) and DOCX (via docx),
 * so both export formats are available for every template. Both renderers take
 * the chosen font so the template is typeface-agnostic.
 */
export interface ResumeTemplate {
  id: string;
  name: string;
  description: string;
  /** Functional component rendered by @react-pdf/renderer. */
  PdfView: (props: { resume: Resume; font: PdfFontPair }) => ReactElement;
  /** Builds a docx Document from the resume, using the given font name. */
  toDocx: (resume: Resume, fontName: string) => Document;
}

export type TemplateId =
  | "minimal"
  | "professional"
  | "classic"
  | "compact"
  | "academic"
  | "technical";
