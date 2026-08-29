import { NextRequest, NextResponse } from "next/server";
import { parseResumeFile } from "@/lib/parse";
import { evaluateResume } from "@/lib/evaluate";

export const runtime = "nodejs";
export const maxDuration = 60;
// Vercel Functions have a 4.5 MB body limit. Keep this lower so a clear JSON
// response reaches the browser instead of a platform-generated 413 page.
const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: "This file is too large. Please upload a PDF or DOCX smaller than 4 MB." },
        { status: 413 },
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const { resume, format, parser } = await parseResumeFile(
      buffer,
      file.name,
      file.type,
    );

    // Deterministic explainable score + LLM notes/suggestions (rules fallback).
    const evaluation = await evaluateResume(resume);

    return NextResponse.json({ resume, evaluation, format, parser });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to parse resume.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
