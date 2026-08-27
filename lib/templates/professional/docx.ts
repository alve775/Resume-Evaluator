import {
  Document,
  Paragraph,
  TextRun,
  BorderStyle,
  Table,
  TableRow,
  TableCell,
  WidthType,
} from "docx";
import type { Resume } from "@/lib/types";
import {
  DOCX,
  sectionHeading,
  bodyPara,
  bulletPara,
  entryPara,
  metaPara,
  dateRange,
} from "../docx-shared";

/** Smaller heading for the narrow left rail. */
function railHeading(text: string): Paragraph {
  return new Paragraph({
    spacing: { before: 160, after: 70 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: DOCX.LINE } },
    children: [
      new TextRun({
        text: text.toUpperCase(),
        bold: true,
        color: DOCX.INK,
        size: 17,
        characterSpacing: 12,
      }),
    ],
  });
}

function railText(text: string, color = DOCX.BODY): Paragraph {
  return new Paragraph({
    spacing: { after: 20 },
    children: [new TextRun({ text, size: 17, color })],
  });
}

function railLabel(text: string): Paragraph {
  return new Paragraph({
    spacing: { before: 40, after: 10 },
    children: [new TextRun({ text, bold: true, size: 17, color: DOCX.INK })],
  });
}

const NONE = { style: BorderStyle.NONE, size: 0, color: "auto" };

/**
 * Plain, light two-column DOCX — mirrors the professional PDF template.
 * Slim left rail (contact / skills / education) + main column; monochrome,
 * a single hairline divider between the columns, no shading.
 */
export function professionalToDocx(resume: Resume): Document {
  const c = resume.contact;

  // ── Rail ──
  const rail: Paragraph[] = [];
  const contactBits = [c.email, c.phone, c.location, c.linkedin, c.website].filter(
    (x): x is string => Boolean(x),
  );
  if (contactBits.length) {
    rail.push(railHeading("Contact"));
    for (const l of contactBits) rail.push(railText(l));
  }
  if (resume.skills.length) {
    rail.push(railHeading("Skills"));
    for (const s of resume.skills) {
      if (s.name) rail.push(railLabel(s.name));
      rail.push(railText(s.items.join(", ")));
    }
  }
  if (resume.education.length) {
    rail.push(railHeading("Education"));
    for (const ed of resume.education) {
      rail.push(railLabel(ed.institution));
      if (ed.degree) rail.push(railText(ed.degree));
      if (ed.startDate || ed.endDate) rail.push(railText(dateRange(ed.startDate, ed.endDate), DOCX.MUTE));
      if (ed.detail) rail.push(railText(ed.detail, DOCX.MUTE));
    }
  }

  // ── Main ──
  const main: Paragraph[] = [];
  if (resume.summary) {
    main.push(sectionHeading("Summary"));
    main.push(bodyPara(resume.summary));
  }
  if (resume.experience.length) {
    main.push(sectionHeading("Experience"));
    for (const e of resume.experience) {
      const company = e.company ? `, ${e.company}` : undefined;
      main.push(entryPara(e.role || e.company, e.role ? company : undefined, dateRange(e.startDate, e.endDate)));
      if (e.location) main.push(metaPara(e.location));
      for (const b of e.bullets) main.push(bulletPara(b));
    }
  }
  if (resume.projects.length) {
    main.push(sectionHeading("Projects"));
    for (const p of resume.projects) {
      main.push(entryPara(p.name, p.link ? `  (${p.link})` : undefined));
      if (p.description) main.push(metaPara(p.description, 19));
      for (const b of p.bullets) main.push(bulletPara(b));
    }
  }
  for (const sec of resume.additionalSections) {
    main.push(sectionHeading(sec.heading));
    for (const b of sec.bullets) main.push(bulletPara(b));
  }

  const railCell = new TableCell({
    width: { size: 33, type: WidthType.PERCENTAGE },
    margins: { top: 60, bottom: 60, left: 0, right: 220 },
    borders: { top: NONE, bottom: NONE, left: NONE, right: { style: BorderStyle.SINGLE, size: 4, color: DOCX.LINE } },
    children: rail,
  });
  const mainCell = new TableCell({
    width: { size: 67, type: WidthType.PERCENTAGE },
    margins: { top: 60, bottom: 60, left: 260, right: 0 },
    borders: { top: NONE, bottom: NONE, left: NONE, right: NONE },
    children: main,
  });

  const table = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: { top: NONE, bottom: NONE, left: NONE, right: NONE, insideHorizontal: NONE, insideVertical: NONE },
    rows: [new TableRow({ children: [railCell, mainCell] })],
  });

  // Full-width header above the columns
  const header: Paragraph[] = [];
  if (c.name) {
    header.push(new Paragraph({ spacing: { after: 20 }, children: [new TextRun({ text: c.name, bold: true, size: 40, color: DOCX.INK })] }));
  }
  if (c.title) {
    header.push(new Paragraph({ children: [new TextRun({ text: c.title, size: 21, color: DOCX.MUTE })] }));
  }
  header.push(
    new Paragraph({
      spacing: { before: 40, after: 120 },
      border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: DOCX.LINE } },
      children: [],
    }),
  );

  return new Document({
    sections: [
      {
        properties: { page: { margin: { top: 720, bottom: 720, left: 780, right: 780 } } },
        children: [...header, table],
      },
    ],
  });
}
