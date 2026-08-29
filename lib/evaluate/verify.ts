import type { Resume } from "@/lib/types";
import type { RewriteVerification } from "./types";

/**
 * Fact-preservation guard for LLM rewrites.
 *
 * The LLM is instructed never to invent facts, but instructions aren't a
 * guarantee. This deterministic check compares a proposed rewrite against the
 * resume's own text and flags any **new quantitative claim** (a number, %, or
 * count) that doesn't appear in the original — the classic résumé hallucination
 * ("improved accuracy by 35%", "served 500+ users"). Numbers are the highest-
 * signal fabrication and the easiest to verify objectively.
 */

// Matches numeric tokens: 35, 35%, 500+, 3.71, 1,200, 40% etc.
const NUM_RE = /\d[\d,]*(?:\.\d+)?\+?%?/g;

function normalize(token: string): string {
  return token.replace(/,/g, "").replace(/\.0+$/, "").toLowerCase();
}

function numberTokens(text: string): string[] {
  return text.match(NUM_RE) ?? [];
}

/** Flatten every string field of the resume into one searchable corpus. */
export function resumeCorpus(resume: Resume): string {
  const parts: string[] = [];
  const c = resume.contact;
  parts.push(c.name, c.title, c.email, c.phone, c.location, c.website ?? "", c.linkedin ?? "");
  parts.push(resume.summary);
  for (const e of resume.experience) {
    parts.push(e.role, e.company, e.location ?? "", e.startDate, e.endDate, ...e.bullets);
  }
  for (const ed of resume.education) {
    parts.push(ed.institution, ed.degree, ed.detail ?? "", ed.startDate ?? "", ed.endDate ?? "");
  }
  for (const p of resume.projects) {
    parts.push(p.name, p.description ?? "", ...p.bullets);
  }
  for (const s of resume.skills) {
    parts.push(s.name, ...s.items);
  }
  for (const sec of resume.additionalSections) {
    parts.push(sec.heading, ...sec.bullets);
  }
  return parts.join(" \n ");
}

/**
 * Returns whether `proposed` introduces quantitative claims absent from the
 * original text or anywhere else in the resume.
 */
export function verifyRewrite(
  original: string,
  proposed: string,
  corpus: string,
): RewriteVerification {
  const known = new Set(
    [...numberTokens(original), ...numberTokens(corpus)].map(normalize),
  );
  const seen = new Set<string>();
  const addedClaims: string[] = [];
  for (const raw of numberTokens(proposed)) {
    if (known.has(normalize(raw))) continue;
    if (seen.has(normalize(raw))) continue;
    seen.add(normalize(raw));
    addedClaims.push(raw);
  }
  return { status: addedClaims.length ? "unverified" : "safe", addedClaims };
}
