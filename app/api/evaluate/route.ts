import { NextRequest, NextResponse } from "next/server";
import { RuleBasedEvaluator } from "@/lib/evaluate/rules";
import { evaluateWithLLM } from "@/lib/evaluate/llm";
import type { Resume } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

/**
 * POST /api/evaluate
 * Takes a Resume JSON body and returns a fresh Evaluation.
 * Used by the review page's "Re-evaluate" button after the user
 * has edited their resume or accepted/rejected suggestions.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const resume = body.resume as Resume;

    if (!resume || !resume.contact) {
      return NextResponse.json(
        { error: "Invalid resume data." },
        { status: 400 },
      );
    }

    // Prefer LLM; fall back to rule-based.
    let evaluation = await evaluateWithLLM(resume);
    if (!evaluation) {
      evaluation = await new RuleBasedEvaluator().evaluate(resume);
    }

    return NextResponse.json({ evaluation });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Evaluation failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
