import type { Resume } from "@/lib/types";
import type {
  Evaluation,
  Suggestion,
  CategoryScore,
  Severity,
  FieldRef,
} from "./types";
import { chatJSON, stripJsonFences, type ChatMessage } from "@/lib/llm/client";

/**
 * LLM resume evaluator. Provider config and the request/timeout plumbing live in
 * the shared client (lib/llm/client.ts); this module owns the evaluation prompt
 * and the parsing/validation of the model's scored output.
 *
 * Graceful by design: if the provider is unreachable, times out, or returns
 * unusable output, `evaluateWithLLM()` returns `null` so the caller can fall
 * back to the rule-based evaluator instead of failing.
 */

const WEIGHTS: Record<string, number> = {
  contact: 0.25,
  summary: 0.2,
  experience: 0.3,
  education: 0.15,
  skills: 0.1,
};

const CATEGORY_LABELS: Record<string, string> = {
  contact: "Contact information",
  summary: "Professional summary",
  experience: "Work experience",
  education: "Education",
  skills: "Skills",
};

const VALID_SECTIONS = new Set([
  "contact",
  "summary",
  "experience",
  "education",
  "projects",
  "skills",
  "general",
]);

const VALID_FIELD_TYPES = new Set([
  "contact",
  "summary",
  "experience",
  "education",
  "project",
  "skills",
]);

const SYSTEM_PROMPT = `You are an elite resume reviewer and ATS-optimization expert. You think like both an automated ATS parser and a senior recruiter. Given a resume as JSON, you produce a single JSON object (no markdown, no commentary) with exactly this shape:

{
  "categories": [
    {"id":"contact","label":"Contact information","score":0.95,"notes":["short note"]},
    {"id":"summary","label":"Professional summary","score":0.7,"notes":["short note"]},
    {"id":"experience","label":"Work experience","score":0.6,"notes":["short note"]},
    {"id":"education","label":"Education","score":0.9,"notes":["short note"]},
    {"id":"skills","label":"Skills","score":0.8,"notes":["short note"]}
  ],
  "suggestions": [
    {
      "section":"summary",
      "severity":"warning",
      "title":"Short action title",
      "reason":"Specific, concrete explanation of the problem and the fix.",
      "original":"exact existing text being replaced (optional)",
      "proposed":"improved replacement text (optional)",
      "field":{"type":"summary"},
      "bulletIndex":0
    }
  ]
}

RULES FOR SCORES (each 0..1):
- contact: 1.0 if name, valid email, phone, and location are present; penalize missing or invalid fields.
- summary: penalize missing, first-person ("I"/"my"), too short, too long, or vague/generic summaries.
- experience: reward roles that have company, role, dates, and 3+ bullets with quantified impact and strong action verbs; penalize vague or missing details.
- education: 1.0 if at least one entry has both institution and degree.
- skills: reward 6+ clearly grouped relevant skills; penalize very few, ungrouped, or empty skill lists.

RULES FOR SUGGESTIONS:
- Be specific and actionable. Every suggestion needs a clear "title" and a concrete "reason". Do NOT invent facts — never fabricate employers, companies, degrees, certifications, dates, URLs, or credentials that are not present in the resume. Only rephrase or improve what is given.
- "severity" is one of "error" (must-fix/blocking), "warning" (should-fix), "info" (polish).
- "section" is one of: contact, summary, experience, education, projects, skills, general.
- Return at most 5 high-value suggestions, ordered by importance. Limit "notes" to at most 1 per category. Keep every "proposed" rewrite concise (under ~120 words) and every "reason" under ~40 words.
- To rewrite a whole text field, set "field" to the correct ref and put the existing text in "original" and the improved text in "proposed". Valid field refs:
  contact fields: {"type":"contact","field":"name"|"title"|"email"|"phone"|"location"|"website"|"linkedin"}
  summary: {"type":"summary"}
  experience item i: {"type":"experience","index":i,"field":"company"|"role"|"startDate"|"endDate"}
  education item i: {"type":"education","index":i,"field":"institution"|"degree"}
  project item i: {"type":"project","index":i,"field":"name"}
- To rewrite a single bullet in an experience or project, set field to {"type":"experience"|"project","index":i,"field":"bullets"} and "bulletIndex" to the bullet's 0-based index; "original" MUST be the exact current bullet text and "proposed" the improved version (strong action verb, quantified outcome where possible).
- Do NOT set "field" for suggestions that restructure whole arrays (e.g. regrouping a skills "items" list). For those, leave "field" out, put the improved version in "proposed", and explain in "reason". Only set "field" for single text fields and single-bullet rewrites.

Return ONLY the JSON object, with all scores as numbers between 0 and 1.`;

function buildUserPrompt(resume: Resume): string {
  return `Evaluate this resume and return the JSON described in the system prompt (scores 0..1, concrete suggestions). Do not invent missing information.\n\nResume (JSON):\n${JSON.stringify(resume)}`;
}

const clamp = (n: number, lo = 0, hi = 1) =>
  Math.min(hi, Math.max(lo, Number.isFinite(n) ? n : 0));

function asString(v: unknown, fallback = ""): string {
  return typeof v === "string" ? v : fallback;
}

function asSection(v: unknown): Suggestion["section"] {
  const s = asString(v);
  return VALID_SECTIONS.has(s) ? (s as Suggestion["section"]) : "general";
}

function asSeverity(v: unknown): Severity {
  const s = asString(v);
  return s === "error" || s === "warning" ? s : "info";
}

function asField(v: unknown): FieldRef | undefined {
  if (!v) return undefined;

  // Handle string formats like "linkedin", "contact.email", "summary"
  if (typeof v === "string") {
    const s = v.toLowerCase().trim();
    if (s === "summary") return { type: "summary" };
    if (s === "name" || s === "title" || s === "email" || s === "phone" || s === "location" || s === "website" || s === "linkedin") {
      return { type: "contact", field: s };
    }
    if (s.startsWith("contact.")) {
      return { type: "contact", field: s.replace("contact.", "") };
    }
  }

  // Handle object formats
  if (typeof v === "object") {
    const o = v as Record<string, unknown>;
    const type = asString(o.type || o.section);
    const field = asString(o.field || o.target || o.property);

    if (type === "summary" || field === "summary") return { type: "summary" };

    if (type === "contact" || field === "linkedin" || field === "website" || field === "email" || field === "phone" || field === "location" || field === "name" || field === "title") {
      return { type: "contact", field: field || type };
    }

    const index = Number((o as { index?: unknown }).index ?? 0);
    const safeIndex = Number.isInteger(index) && index >= 0 ? index : 0;

    if (type === "experience") return { type: "experience", index: safeIndex, field: field || "bullets" };
    if (type === "education") return { type: "education", index: safeIndex, field: field || "degree" };
    if (type === "project") return { type: "project", index: safeIndex, field: field || "bullets" };
    if (type === "skills") return { type: "skills", index: safeIndex, field: field || "items" };
  }

  return undefined;
}

function parseEvaluation(raw: string): Evaluation | null {
  // Strip any markdown fences the model might add despite format:json.
  const jsonStr = stripJsonFences(raw);
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonStr);
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== "object") return null;
  const o = parsed as Record<string, unknown>;

  // ---- Categories ----
  const categories: CategoryScore[] = [];
  if (Array.isArray(o.categories)) {
    for (const rawCat of o.categories) {
      if (!rawCat || typeof rawCat !== "object") continue;
      const c = rawCat as Record<string, unknown>;
      const id = asString(c.id);
      if (!CATEGORY_LABELS[id]) continue;
      const notes = Array.isArray(c.notes)
        ? c.notes.filter((n): n is string => typeof n === "string").slice(0, 2)
        : [];
      categories.push({
        id,
        label: asString(c.label, CATEGORY_LABELS[id]),
        score: clamp(Number(c.score)),
        notes: notes.length ? notes : ["No specific concerns."],
      });
    }
  }
  if (categories.length === 0) return null;

  // ---- Suggestions ----
  const suggestions: Suggestion[] = [];
  if (Array.isArray(o.suggestions)) {
    for (const rs of o.suggestions) {
      if (!rs || typeof rs !== "object") continue;
      const s = rs as Record<string, unknown>;
      const suggestion: Suggestion = {
        id: `llm-${Math.random().toString(36).slice(2, 10)}`,
        section: asSection(s.section),
        severity: asSeverity(s.severity),
        title: asString(s.title) || "Improve this section",
        reason: asString(s.reason) || "See details and consider editing.",
      };
      const original = asString(s.original);
      const proposed = asString(s.proposed);
      if (original) suggestion.original = original;
      if (proposed) suggestion.proposed = proposed;
      const field = asField(s.field);
      if (field) suggestion.field = field;
      const bi = Number((s as { bulletIndex?: unknown }).bulletIndex);
      if (Number.isInteger(bi) && bi >= 0) suggestion.bulletIndex = bi;
      suggestions.push(suggestion);
    }
  }

  // ---- Overall (weighted, mirrors the rule-based math) ----
  let overall = 0;
  let weightSum = 0;
  for (const cat of categories) {
    const w = WEIGHTS[cat.id] ?? 0.1;
    overall += cat.score * w;
    weightSum += w;
  }
  overall = (overall / weightSum) * 100;

  return {
    overall: Math.round(overall),
    categories,
    suggestions,
    engine: "llm",
  };
}

async function callLLM(resume: Resume): Promise<Evaluation | null> {
  const messages: ChatMessage[] = [
    { role: "system", content: SYSTEM_PROMPT },
    { role: "user", content: buildUserPrompt(resume) },
  ];
  const content = await chatJSON(messages);
  if (!content) return null;
  return parseEvaluation(content);
}

// Re-exported from the shared client for backward compatibility.
export { checkLLM, type LLMStatus, type LLMStatus as OllamaStatus } from "@/lib/llm/client";

/**
 * Evaluate a resume with the configured LLM (Ollama by default, or an
 * OpenAI-compatible provider like Groq/OpenRouter when configured). Returns
 * `null` (not a throw) when the LLM is unavailable or the response could not be
 * parsed, so callers can fall back to the rule-based evaluator instead of failing.
 */
export async function evaluateWithLLM(resume: Resume): Promise<Evaluation | null> {
  return callLLM(resume);
}
