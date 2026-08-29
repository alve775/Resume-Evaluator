import type { Resume } from "@/lib/types";
import type { EvidenceItem } from "./types";

/**
 * Deterministic, explainable resume analysis.
 *
 * Produces, per category, a set of measurable checks and a score derived
 * *only* from those checks — so the number is reproducible and every point is
 * traceable to a concrete observation. This is the "why" behind each score;
 * the LLM layer adds qualitative notes and rewrite suggestions on top.
 */

export interface CategoryEvidence {
  id: string;
  label: string;
  score: number; // 0..1, computed from the checks below
  items: EvidenceItem[];
}

/** Category weights for the overall score (must mirror the LLM/rules weights). */
export const CATEGORY_WEIGHTS: Record<string, number> = {
  contact: 0.25,
  summary: 0.2,
  experience: 0.3,
  education: 0.15,
  skills: 0.1,
};

const STRONG_VERBS = new Set([
  "led", "managed", "built", "created", "developed", "designed", "launched",
  "improved", "increased", "reduced", "achieved", "delivered", "drove",
  "implemented", "coordinated", "spearheaded", "optimized", "grew", "owned",
  "shipped", "collaborated", "trained", "mentored", "engineered", "architected",
  "automated", "analyzed", "deployed", "integrated", "streamlined",
  "established", "generated", "negotiated", "researched", "published",
  "presented", "founded", "led", "scaled", "migrated", "refactored",
]);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface Check {
  label: string;
  value: number; // 0..1
  weight: number;
  detail?: string;
}

function statusOf(value: number): EvidenceItem["status"] {
  if (value >= 0.8) return "pass";
  if (value >= 0.4) return "warn";
  return "fail";
}

function build(id: string, label: string, checks: Check[]): CategoryEvidence {
  const totalWeight = checks.reduce((s, c) => s + c.weight, 0) || 1;
  const score = checks.reduce((s, c) => s + c.value * c.weight, 0) / totalWeight;
  const items: EvidenceItem[] = checks.map((c) => ({
    label: c.label,
    status: statusOf(c.value),
    detail: c.detail,
  }));
  return { id, label, score, items };
}

const strongVerb = (b: string) =>
  STRONG_VERBS.has(b.trim().toLowerCase().split(/\s+/)[0]?.replace(/[^a-z]/g, "") ?? "");
const quantified = (b: string) => /\d/.test(b);
const tooLong = (b: string) => b.trim().split(/\s+/).filter(Boolean).length > 30;

export function analyzeEvidence(resume: Resume): CategoryEvidence[] {
  const c = resume.contact;

  // ── Contact ──
  const emailOk = Boolean(c.email.trim()) && EMAIL_RE.test(c.email.trim());
  const contact = build("contact", "Contact information", [
    { label: "Name present", value: c.name.trim() ? 1 : 0, weight: 1, detail: c.name.trim() ? c.name.trim() : "No name found" },
    { label: "Valid email", value: emailOk ? 1 : 0, weight: 1, detail: !c.email.trim() ? "No email" : emailOk ? c.email.trim() : `"${c.email}" looks invalid` },
    { label: "Phone number", value: c.phone.trim() ? 1 : 0.5, weight: 0.7, detail: c.phone.trim() || "No phone number" },
    { label: "Location", value: c.location.trim() ? 1 : 0.5, weight: 0.5, detail: c.location.trim() || "No location listed" },
    { label: "LinkedIn / website", value: (c.linkedin || c.website) ? 1 : 0.5, weight: 0.4, detail: (c.linkedin || c.website) ? "Link present" : "No LinkedIn or website" },
  ]);

  // ── Summary ──
  const words = resume.summary.trim().split(/\s+/).filter(Boolean).length;
  const firstPerson = /\b(I|me|my|myself)\b/i.test(resume.summary);
  const summary = build("summary", "Professional summary", [
    { label: "Summary present", value: words > 0 ? 1 : 0, weight: 1, detail: words > 0 ? `${words} words` : "No summary section" },
    { label: "Concise length", value: words === 0 ? 0 : words >= 15 && words <= 60 ? 1 : 0.5, weight: 0.8, detail: words === 0 ? "—" : `${words} words (ideal 15–60)` },
    { label: "Third-person voice", value: words === 0 ? 0 : firstPerson ? 0.4 : 1, weight: 0.6, detail: firstPerson ? "Uses first-person (I / my)" : "No first-person pronouns" },
    { label: "Concrete/measurable", value: words === 0 ? 0 : /\d/.test(resume.summary) ? 1 : 0.5, weight: 0.4, detail: /\d/.test(resume.summary) ? "Includes a number/metric" : "No numbers or metrics" },
  ]);

  // ── Experience ──
  const roles = resume.experience;
  let experience: CategoryEvidence;
  if (roles.length === 0) {
    experience = build("experience", "Work experience", [
      { label: "Has experience", value: 0, weight: 1, detail: "No work experience listed" },
    ]);
  } else {
    const withHeader = roles.filter((e) => e.company.trim() && e.role.trim()).length;
    const withDates = roles.filter((e) => e.startDate.trim() && e.endDate.trim()).length;
    const bullets = roles.flatMap((e) => e.bullets).map((b) => b.trim()).filter(Boolean);
    const nBul = bullets.length || 1;
    const nQuant = bullets.filter(quantified).length;
    const nVerb = bullets.filter(strongVerb).length;
    const nLong = bullets.filter(tooLong).length;
    const avgBul = bullets.length / roles.length;
    experience = build("experience", "Work experience", [
      { label: "Title + company", value: withHeader / roles.length, weight: 1.2, detail: `${withHeader}/${roles.length} roles have both a title and company` },
      { label: "Dates present", value: withDates / roles.length, weight: 0.8, detail: `${withDates}/${roles.length} roles have a date range` },
      { label: "Enough detail", value: Math.min(1, avgBul / 3), weight: 0.8, detail: `~${avgBul.toFixed(1)} bullets per role (aim for 3+)` },
      { label: "Measurable impact", value: nQuant / nBul, weight: 1.2, detail: `${nQuant}/${bullets.length} bullets include a number or metric` },
      { label: "Strong action verbs", value: nVerb / nBul, weight: 0.8, detail: `${nVerb}/${bullets.length} bullets start with a strong action verb` },
      { label: "Bullet length", value: 1 - Math.min(1, nLong / nBul), weight: 0.4, detail: nLong ? `${nLong} bullet(s) run long (>~2 lines)` : "All bullets a readable length" },
    ]);
  }

  // ── Education ──
  const edu = resume.education;
  const eduComplete = edu.filter((e) => e.institution.trim() && e.degree.trim()).length;
  const education = build("education", "Education", [
    { label: "Has education", value: edu.length ? 1 : 0, weight: 0.6, detail: edu.length ? `${edu.length} entr${edu.length === 1 ? "y" : "ies"}` : "No education section" },
    { label: "Institution + degree", value: edu.length ? eduComplete / edu.length : 0, weight: 1, detail: edu.length ? `${eduComplete}/${edu.length} entries have institution and degree` : "—" },
  ]);

  // ── Skills ──
  const skillItems = resume.skills.flatMap((s) => s.items).filter(Boolean);
  const groups = resume.skills.filter((s) => s.name.trim()).length;
  const skills = build("skills", "Skills", [
    { label: "Enough skills", value: Math.min(1, skillItems.length / 6), weight: 1, detail: `${skillItems.length} skill${skillItems.length === 1 ? "" : "s"} listed (aim for 6+)` },
    { label: "Grouped by category", value: resume.skills.length === 0 ? 0 : groups === resume.skills.length ? 1 : 0.5, weight: 0.4, detail: groups ? `${groups} labelled group(s)` : "Skills are not grouped" },
  ]);

  return [contact, summary, experience, education, skills];
}

/** Weighted 0..100 overall score derived purely from the deterministic checks. */
export function overallFromEvidence(categories: CategoryEvidence[]): number {
  let sum = 0;
  let weightSum = 0;
  for (const cat of categories) {
    const w = CATEGORY_WEIGHTS[cat.id] ?? 0.1;
    sum += cat.score * w;
    weightSum += w;
  }
  return Math.round((sum / (weightSum || 1)) * 100);
}
