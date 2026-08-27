import { MinimalPdfView } from "./minimal/pdf";
import { minimalToDocx } from "./minimal/docx";
import { ProfessionalPdfView } from "./professional/pdf";
import { professionalToDocx } from "./professional/docx";
import { TEMPLATE_META } from "./meta";
import type { ResumeTemplate, TemplateId } from "./types";

const registry: Record<TemplateId, ResumeTemplate> = {
  minimal: { id: "minimal", name: "Minimal", description: TEMPLATE_META[0].description, PdfView: MinimalPdfView, toDocx: minimalToDocx },
  professional: { id: "professional", name: "Professional", description: TEMPLATE_META[1].description, PdfView: ProfessionalPdfView, toDocx: professionalToDocx },
};

export function getTemplate(id: string): ResumeTemplate | null {
  return (registry as Record<string, ResumeTemplate>)[id] ?? null;
}

export { TEMPLATE_META };

