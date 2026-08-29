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

/**
 * Result of checking a proposed rewrite against the resume's own content.
 * "safe" = introduces no new quantitative claims; "unverified" = the rewrite
 * adds numbers/metrics not found in the original resume (possible fabrication).
 */
export interface RewriteVerification {
  status: "safe" | "unverified";
  addedClaims: string[];
}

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
  /** Fact-check of `proposed` vs the resume (set for rewrite suggestions). */
  verification?: RewriteVerification;
}

/** A single deterministic, human-readable check behind a category score. */
export interface EvidenceItem {
  label: string;
  status: "pass" | "warn" | "fail";
  detail?: string;
}

export interface CategoryScore {
  id: string;
  label: string;
  score: number; // 0..1 relative quality
  notes: string[];
  /** Deterministic checks that explain how `score` was computed. */
  evidence?: EvidenceItem[];
}

export interface Evaluation {
  overall: number; // 0..100
  categories: CategoryScore[];
  suggestions: Suggestion[];
  /**
   * Which engine produced this evaluation (used for UI hinting only).
   * "hybrid" = deterministic explainable score + LLM notes/suggestions.
   */
  engine?: "llm" | "rules" | "hybrid";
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
