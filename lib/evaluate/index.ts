import type { Resume } from "@/lib/types";
import type { CategoryScore, Evaluation, Suggestion } from "./types";
import { analyzeEvidence, overallFromEvidence } from "./evidence";
import { evaluateWithLLM } from "./llm";
import { RuleBasedEvaluator } from "./rules";
import { resumeCorpus, verifyRewrite } from "./verify";

/**
 * Hybrid resume evaluation.
 *
 * The SCORE is deterministic and explainable — computed purely from the
 * measurable checks in `analyzeEvidence` (reproducible, stable across runs).
 * The LLM (when available) contributes only the qualitative *notes* and the
 * concrete *rewrite suggestions*; if the LLM is unavailable we fall back to the
 * rule-based engine's suggestions. Either way, the number is defensible.
 */
export async function evaluateResume(resume: Resume): Promise<Evaluation> {
  const evidence = analyzeEvidence(resume);

  // LLM adds qualitative colour + rewrites (may be null if unavailable).
  const llm = await evaluateWithLLM(resume);
  const rules = llm ? null : await new RuleBasedEvaluator().evaluate(resume);

  const llmNotesById = new Map(
    (llm?.categories ?? []).map((c) => [c.id, c.notes]),
  );

  const categories: CategoryScore[] = evidence.map((cat) => {
    const llmNotes = llmNotesById.get(cat.id)?.filter(Boolean).slice(0, 2);
    return {
      id: cat.id,
      label: cat.label,
      score: cat.score,
      evidence: cat.items,
      notes: llmNotes?.length ? llmNotes : deriveNotes(cat),
    };
  });

  const rawSuggestions = llm?.suggestions ?? rules?.suggestions ?? [];
  const corpus = resumeCorpus(resume);
  const suggestions: Suggestion[] = rawSuggestions.map((s) =>
    s.original && s.proposed
      ? { ...s, verification: verifyRewrite(s.original, s.proposed, corpus) }
      : s,
  );

  return {
    overall: overallFromEvidence(evidence),
    categories,
    suggestions,
    engine: llm ? "hybrid" : "rules",
  };
}

/** When there are no LLM notes, summarise the failing checks as notes. */
function deriveNotes(cat: { items: { status: string; label: string; detail?: string }[] }): string[] {
  const problems = cat.items
    .filter((i) => i.status !== "pass")
    .map((i) => i.detail || i.label)
    .slice(0, 2);
  return problems.length ? problems : ["All checks passed."];
}
