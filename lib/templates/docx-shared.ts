import {
  Paragraph,
  TextRun,
  BorderStyle,
  TabStopType,
  TabStopPosition,
} from "docx";

/**
 * Shared building blocks for the plain, minimal DOCX templates.
 * Monochrome ink + grays, one typeface, classic underlined section headings —
 * mirrors the plain PDF look so PDF and DOCX downloads match.
 *
 * Note: docx font sizes are in half-points (size: 20 → 10pt).
 */
export const DOCX = {
  INK: "1A1A1A", // name + headings
  BODY: "333333", // body copy
  MUTE: "666666", // dates, contact, secondary
  LINE: "CCCCCC", // hairlines
};

/** Uppercase, lightly tracked, underlined section heading. */
export function sectionHeading(text: string): Paragraph {
  return new Paragraph({
    spacing: { before: 220, after: 90 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: DOCX.LINE } },
    children: [
      new TextRun({
        text: text.toUpperCase(),
        bold: true,
        color: DOCX.INK,
        size: 20,
        characterSpacing: 14,
      }),
    ],
  });
}

export function bodyPara(text: string): Paragraph {
  return new Paragraph({
    spacing: { after: 60 },
    children: [new TextRun({ text, size: 19, color: DOCX.BODY })],
  });
}

/** Bulleted line ("•  text"). */
export function bulletPara(text: string): Paragraph {
  return new Paragraph({
    spacing: { after: 30 },
    indent: { left: 260 },
    children: [
      new TextRun({ text: "•  ", color: DOCX.BODY }),
      new TextRun({ text, size: 19, color: DOCX.BODY }),
    ],
  });
}

/** Bold title (+ optional normal continuation) with dates right-tabbed. */
export function entryPara(
  titleBold: string,
  titleRest?: string,
  dates?: string,
): Paragraph {
  const runs: TextRun[] = [
    new TextRun({ text: titleBold, bold: true, size: 20, color: DOCX.INK }),
  ];
  if (titleRest) runs.push(new TextRun({ text: titleRest, size: 20, color: DOCX.BODY }));
  if (dates) runs.push(new TextRun({ text: `\t${dates}`, size: 18, color: DOCX.MUTE }));
  return new Paragraph({
    spacing: { before: 100, after: 20 },
    tabStops: dates
      ? [{ type: TabStopType.RIGHT, position: TabStopPosition.MAX }]
      : undefined,
    children: runs,
  });
}

/** Small muted secondary line (degree detail, project stack, location). */
export function metaPara(text: string, size = 18): Paragraph {
  return new Paragraph({
    spacing: { after: 20 },
    children: [new TextRun({ text, size, color: DOCX.MUTE })],
  });
}

/** "Label:  a, b, c" skills row. */
export function skillPara(name: string, items: string): Paragraph {
  const runs: TextRun[] = [];
  if (name) runs.push(new TextRun({ text: `${name}:  `, bold: true, size: 19, color: DOCX.INK }));
  runs.push(new TextRun({ text: items, size: 19, color: DOCX.BODY }));
  return new Paragraph({ spacing: { after: 40 }, children: runs });
}

export function dateRange(start?: string, end?: string): string {
  return [start, end].filter(Boolean).join(" – ");
}
