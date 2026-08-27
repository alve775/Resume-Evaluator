import { NextRequest, NextResponse } from "next/server";
import { renderResumePdf, renderResumeDocx } from "@/lib/export";
import type { Resume } from "@/lib/types";

export const runtime = "nodejs";

const MAX_RESUME_BYTES = 1024 * 1024; // safety cap on incoming payload

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { resume, templateId, format } = body as {
      resume: Resume;
      templateId: string;
      format: "pdf" | "docx";
    };

    if (!resume || typeof templateId !== "string") {
      return NextResponse.json(
        { error: "Missing resume or template." },
        { status: 400 },
      );
    }
    if (format !== "pdf" && format !== "docx") {
      return NextResponse.json(
        { error: "Format must be 'pdf' or 'docx'." },
        { status: 400 },
      );
    }

    const buffer =
      format === "pdf"
        ? await renderResumePdf(resume, templateId)
        : await renderResumeDocx(resume, templateId);

    const safeName =
      (resume.contact?.name || "resume")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 40) || "resume";

    const contentType =
      format === "pdf"
        ? "application/pdf"
        : "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `attachment; filename="${safeName}.${format}"`,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to export resume.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
