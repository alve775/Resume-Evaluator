import { renderToBuffer } from "@react-pdf/renderer";
import { Packer } from "docx";
import type { Resume } from "@/lib/types";
import { getTemplate } from "./templates/registry";
import { getFont } from "./templates/fonts";
import { registerPdfFonts } from "./templates/fonts-register";

export interface ExportPayload {
  resume: Resume;
  templateId: string;
  format: "pdf" | "docx";
  fontId?: string;
}

/**
 * Renders a resume to a PDF buffer using the given template's PdfView.
 */
export async function renderResumePdf(
  resume: Resume,
  templateId: string,
  fontId?: string,
): Promise<Buffer> {
  const template = getTemplate(templateId);
  if (!template) throw new Error(`Unknown template: ${templateId}`);
  registerPdfFonts();
  const el = template.PdfView({ resume, font: getFont(fontId).pdf });
  const buf = await renderToBuffer(el as never);
  return Buffer.from(buf);
}

/**
 * Renders a resume to a DOCX buffer using the given template's toDocx builder.
 */
export async function renderResumeDocx(
  resume: Resume,
  templateId: string,
  fontId?: string,
): Promise<Buffer> {
  const template = getTemplate(templateId);
  if (!template) throw new Error(`Unknown template: ${templateId}`);
  const doc = template.toDocx(resume, getFont(fontId).docx);
  const buf = await Packer.toBuffer(doc);
  return Buffer.from(buf);
}
