import { Document, Paragraph, TextRun, BorderStyle } from "docx";
import type { Resume } from "@/lib/types";
import {
  DOCX,
  sectionHeading,
  bodyPara,
  bulletPara,
  entryPara,
  metaPara,
  skillPara,
  dateRange,
} from "../docx-shared";

/**
 * Plain, minimal, single-column DOCX — mirrors the minimal PDF template.
 */
export function minimalToDocx(resume: Resume): Document {
  const c = resume.contact;
  const children: Paragraph[] = [];

  // Header
  if (c.name) {
    children.push(
      new Paragraph({
        spacing: { after: 20 },
        children: [new TextRun({ text: c.name, bold: true, size: 40, color: DOCX.INK })],
      }),
    );
  }
  if (c.title) {
    children.push(
      new Paragraph({
        spacing: { after: 60 },
        children: [new TextRun({ text: c.title, size: 21, color: DOCX.MUTE })],
      }),
    );
  }
  const contactBits = [c.email, c.phone, c.location, c.linkedin, c.website].filter(Boolean);
  children.push(
    new Paragraph({
      spacing: { after: 140 },
      border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: DOCX.LINE } },
      children: contactBits.length
        ? [new TextRun({ text: contactBits.join("   |   "), size: 18, color: DOCX.MUTE })]
        : [],
    }),
  );

  // Summary
  if (resume.summary) {
    children.push(sectionHeading("Summary"));
    children.push(bodyPara(resume.summary));
  }

  // Experience
  if (resume.experience.length) {
    children.push(sectionHeading("Experience"));
    for (const e of resume.experience) {
      const company = e.company ? `, ${e.company}` : undefined;
      children.push(entryPara(e.role || e.company, e.role ? company : undefined, dateRange(e.startDate, e.endDate)));
      if (e.location) children.push(metaPara(e.location));
      for (const b of e.bullets) children.push(bulletPara(b));
    }
  }

  // Projects
  if (resume.projects.length) {
    children.push(sectionHeading("Projects"));
    for (const p of resume.projects) {
      children.push(entryPara(p.name, p.link ? `  (${p.link})` : undefined));
      if (p.description) children.push(metaPara(p.description, 19));
      for (const b of p.bullets) children.push(bulletPara(b));
    }
  }

  // Education
  if (resume.education.length) {
    children.push(sectionHeading("Education"));
    for (const ed of resume.education) {
      children.push(entryPara(ed.institution, undefined, dateRange(ed.startDate, ed.endDate)));
      if (ed.degree) children.push(bodyPara(ed.degree));
      if (ed.detail) children.push(metaPara(ed.detail));
    }
  }

  // Skills
  if (resume.skills.length) {
    children.push(sectionHeading("Skills"));
    for (const s of resume.skills) children.push(skillPara(s.name, s.items.join(", ")));
  }

  // Additional sections (Publications, Achievements, Leadership, ...)
  for (const sec of resume.additionalSections) {
    children.push(sectionHeading(sec.heading));
    for (const b of sec.bullets) children.push(bulletPara(b));
  }

  return new Document({
    sections: [
      {
        properties: { page: { margin: { top: 720, bottom: 720, left: 900, right: 900 } } },
        children,
      },
    ],
  });
}
