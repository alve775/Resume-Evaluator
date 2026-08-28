import { MinimalPdfView } from "./minimal/pdf";
import { minimalToDocx } from "./minimal/docx";
import { ProfessionalPdfView } from "./professional/pdf";
import { professionalToDocx } from "./professional/docx";
import { ClassicPdfView } from "./classic/pdf";
import { classicToDocx } from "./classic/docx";
import { CompactPdfView } from "./compact/pdf";
import { compactToDocx } from "./compact/docx";
import { AcademicPdfView } from "./academic/pdf";
import { academicToDocx } from "./academic/docx";
import { TechnicalPdfView } from "./technical/pdf";
import { technicalToDocx } from "./technical/docx";
import { TEMPLATE_META } from "./meta";
import type { ResumeTemplate, TemplateId } from "./types";

const meta = (id: TemplateId) => TEMPLATE_META.find((m) => m.id === id)!;

const registry: Record<TemplateId, ResumeTemplate> = {
  minimal: { id: "minimal", name: "Minimal", description: meta("minimal").description, PdfView: MinimalPdfView, toDocx: minimalToDocx },
  professional: { id: "professional", name: "Professional", description: meta("professional").description, PdfView: ProfessionalPdfView, toDocx: professionalToDocx },
  classic: { id: "classic", name: "Classic", description: meta("classic").description, PdfView: ClassicPdfView, toDocx: classicToDocx },
  compact: { id: "compact", name: "Compact", description: meta("compact").description, PdfView: CompactPdfView, toDocx: compactToDocx },
  academic: { id: "academic", name: "Academic CV", description: meta("academic").description, PdfView: AcademicPdfView, toDocx: academicToDocx },
  technical: { id: "technical", name: "Technical", description: meta("technical").description, PdfView: TechnicalPdfView, toDocx: technicalToDocx },
};

export function getTemplate(id: string): ResumeTemplate | null {
  return (registry as Record<string, ResumeTemplate>)[id] ?? null;
}

export { TEMPLATE_META };
