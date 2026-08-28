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
  {
    id: "classic",
    name: "Classic",
    description: "Traditional single-column layout with a centered header — formal and timeless.",
  },
  {
    id: "compact",
    name: "Compact",
    description: "Dense single-column layout that fits more on one page — for longer resumes.",
  },
  {
    id: "academic",
    name: "Academic CV",
    description: "Education & publications first, roomy spacing — built for research and academia.",
  },
  {
    id: "technical",
    name: "Technical",
    description: "Skills-forward layout with projects emphasized — tuned for engineering roles.",
  },
];
