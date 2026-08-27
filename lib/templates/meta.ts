import type { TemplateId } from "./types";

/**
 * Lightweight, dependency-free template metadata.
 * Safe to import from client components (no PDF/docx libraries here).
 */
export const TEMPLATE_META: { id: TemplateId; name: string; description: string }[] = [
  {
    id: "minimal",
    name: "Minimal",
    description: "Plain single-column layout — clean, ATS-friendly, one typeface, no color.",
  },
  {
    id: "professional",
    name: "Professional",
    description: "Plain two-column layout — contact, skills & education in a slim side rail.",
  },
];
