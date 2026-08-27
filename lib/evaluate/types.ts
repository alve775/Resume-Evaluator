import type { Resume, ResumeSection } from "@/lib/types";

/** Points to a specific text field inside the Resume so an Accept can apply the edit. */
export type FieldRef =
  | { type: "contact"; field: string }
  | { type: "summary" }
  | { type: "experience"; index: number; field: string }
  | { type: "education"; index: number; field: string }
  | { type: "project"; index: number; field: string }
  | { type: "skills"; index: number; field: string };

export type Severity = "info" | "warning" | "error";

export interface Suggestion {
  id: string;
  section: ResumeSection | "contact" | "general";
  severity: Severity;
  title: string;
  reason: string;
  original?: string;
  proposed?: string;
  /** When present, Accept/Reject can auto-apply the proposed value to the form. */
  field?: FieldRef;
  /**
   * Used when `field.field` targets a `bullets` array (experience/projects):
   * the 0-based index into that array to replace with `proposed`.
   */
  bulletIndex?: number;
}

export interface CategoryScore {
  id: string;
  label: string;
  score: number; // 0..1 relative quality
  notes: string[];
}

export interface Evaluation {
  overall: number; // 0..100
  categories: CategoryScore[];
  suggestions: Suggestion[];
  /** Which engine produced this evaluation (used for UI hinting only). */
  engine?: "llm" | "rules";
}

/**
 * Contract for any resume evaluator.
 * Both the RuleBasedEvaluator and the LLMEvaluator implement this; either can be
 * used with zero changes to the rest of the app.
 */
export interface Evaluator {
  evaluate(resume: Resume): Promise<Evaluation>;
}

export const collectionFieldLabels: Record<string, string> = {
  company: "Company",
  role: "Job title",
  startDate: "Start date",
  endDate: "End date",
  institution: "Institution",
  degree: "Degree",
  name: "Name",
  email: "Email",
  phone: "Phone",
  location: "Location",
  title: "Headline",
};
