"use client";

import type { Resume } from "@/lib/types";
import { getFont } from "@/lib/templates/fonts";
import MinimalPreview from "./MinimalPreview";
import ProfessionalPreview from "./ProfessionalPreview";
import ClassicPreview from "./ClassicPreview";
import CompactPreview from "./CompactPreview";
import AcademicPreview from "./AcademicPreview";
import TechnicalPreview from "./TechnicalPreview";

/**
 * Wrapper component: picks the correct preview based on templateId + fontId and
 * renders it inside a paper-like container scaled to US Letter proportions.
 */
export default function ResumePreview({
  resume,
  templateId,
  fontId,
}: {
  resume: Resume;
  templateId: string;
  fontId?: string;
}) {
  const fontCss = getFont(fontId).css;
  return (
    <div style={wrapper}>
      <div style={paper}>
        <PreviewBody resume={resume} templateId={templateId} fontCss={fontCss} />
      </div>
    </div>
  );
}

function PreviewBody({
  resume,
  templateId,
  fontCss,
}: {
  resume: Resume;
  templateId: string;
  fontCss: string;
}) {
  switch (templateId) {
    case "professional":
      return <ProfessionalPreview resume={resume} fontCss={fontCss} />;
    case "classic":
      return <ClassicPreview resume={resume} fontCss={fontCss} />;
    case "compact":
      return <CompactPreview resume={resume} fontCss={fontCss} />;
    case "academic":
      return <AcademicPreview resume={resume} fontCss={fontCss} />;
    case "technical":
      return <TechnicalPreview resume={resume} fontCss={fontCss} />;
    default:
      return <MinimalPreview resume={resume} fontCss={fontCss} />;
  }
}

/**
 * A "mat" behind the paper, like the grey surround in a document viewer.
 * The white page against the app ground is a 14.4:1 step; the mat gives the
 * eye an intermediate surface so it lands softly instead of glaring. (On the
 * original near-black build that step was 19.7:1.)
 */
const wrapper: React.CSSProperties = {
  display: "flex",
  justifyContent: "center",
  padding: "28px 20px",
  background: "var(--color-surface)",
  border: "1px solid var(--color-line)",
  borderRadius: 12,
};

/**
 * The paper stays white on purpose — it is a facsimile of the exported PDF,
 * so the dark UI theme deliberately stops at its edge. Only the framing
 * (shadow depth, border) is tuned for the surrounding dark canvas.
 */
const paper: React.CSSProperties = {
  width: "100%",
  maxWidth: 680,
  minHeight: 880,
  background: "#ffffff",
  border: "1px solid rgba(0,0,0,0.10)",
  borderRadius: 6,
  boxShadow: "0 2px 6px rgba(0,0,0,0.28), 0 12px 32px rgba(0,0,0,0.22)",
  padding: "38px 46px",
  overflow: "hidden",
  colorScheme: "light",
};
