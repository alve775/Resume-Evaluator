import { NextRequest, NextResponse } from "next/server";
import { parseResumeFile } from "@/lib/parse";
import { RuleBasedEvaluator } from "@/lib/evaluate/rules";
import { evaluateWithLLM } from "@/lib/evaluate/llm";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const { resume, format } = await parseResumeFile(
      buffer,
      file.name,
      file.type,
    );

    // Prefer the local LLM; fall back to the rule-based engine if it's
    // unavailable, times out, or returns unusable output.
    let evaluation = await evaluateWithLLM(resume);
    if (!evaluation) {
      evaluation = await new RuleBasedEvaluator().evaluate(resume);
    }

    return NextResponse.json({ resume, evaluation, format });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to parse resume.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
