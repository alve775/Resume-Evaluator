import { Document, Paragraph, TextRun, AlignmentType, BorderStyle } from "docx";
import type { Resume } from "@/lib/types";
import {
  DOCX,
  bodyPara,
  bulletPara,
  entryPara,
  metaPara,
  skillPara,
  dateRange,
} from "../docx-shared";

function formatDisplayLink(val: string): string {
  return val.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}

/** Centered, underlined section heading (classic look). */
function centeredHeading(text: string): Paragraph {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 220, after: 90 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: DOCX.LINE } },
    children: [
      new TextRun({
        text: text.toUpperCase(),
        bold: true,
        color: DOCX.INK,
        size: 22,
        characterSpacing: 16,
      }),
    ],
  });
}

/**
 * Classic / Traditional DOCX — single column, centered header, serif.
 */
export function classicToDocx(resume: Resume, fontName: string): Document {
  const c = resume.contact;
  const children: Paragraph[] = [];

  if (c.name) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: c.name, bold: true, size: 46, color: DOCX.INK })],
      }),
    );
  }
  if (c.title) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 40 },
        children: [new TextRun({ text: c.title, size: 23, color: DOCX.MUTE })],
      }),
    );
  }
  const contactBits: string[] = [];
  if (c.email) contactBits.push(c.email);
  if (c.phone) contactBits.push(c.phone);
  if (c.location) contactBits.push(c.location);
  if (c.linkedin) contactBits.push(formatDisplayLink(c.linkedin));
  if (c.website) contactBits.push(formatDisplayLink(c.website));
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 120 },
      border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: DOCX.LINE } },
      children: contactBits.length
        ? [new TextRun({ text: contactBits.join("   |   "), size: 20, color: DOCX.MUTE })]
        : [],
    }),
  );

  if (resume.summary) {
    children.push(centeredHeading("Summary"));
    children.push(bodyPara(resume.summary));
  }
  if (resume.experience.length) {
    children.push(centeredHeading("Experience"));
    for (const e of resume.experience) {
      children.push(entryPara(e.role || e.company, e.role && e.company ? `, ${e.company}` : undefined, dateRange(e.startDate, e.endDate)));
      if (e.location) children.push(metaPara(e.location));
      for (const b of e.bullets) children.push(bulletPara(b));
    }
  }
  if (resume.projects.length) {
    children.push(centeredHeading("Projects"));
    for (const p of resume.projects) {
      children.push(entryPara(p.name, p.link ? `  (${formatDisplayLink(p.link)})` : undefined));
      if (p.description) children.push(metaPara(p.description, 19));
      for (const b of p.bullets) children.push(bulletPara(b));
    }
  }
  if (resume.education.length) {
    children.push(centeredHeading("Education"));
    for (const ed of resume.education) {
      children.push(entryPara(ed.institution, undefined, dateRange(ed.startDate, ed.endDate)));
      if (ed.degree) children.push(bodyPara(ed.degree));
      if (ed.detail) children.push(metaPara(ed.detail));
    }
  }
  if (resume.skills.length) {
    children.push(centeredHeading("Skills"));
    for (const s of resume.skills) children.push(skillPara(s.name, s.items.join(", ")));
  }
  for (const sec of resume.additionalSections) {
    children.push(centeredHeading(sec.heading));
    for (const b of sec.bullets) children.push(bulletPara(b));
  }

  return new Document({
    styles: { default: { document: { run: { font: fontName } } } },
    sections: [
      { properties: { page: { margin: { top: 780, bottom: 780, left: 960, right: 960 } } }, children },
    ],
  });
}
