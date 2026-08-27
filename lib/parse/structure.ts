import type { Resume } from "@/lib/types";

let uid = 0;
function genId(prefix: string) {
  return `${prefix}-${++uid}-${Date.now().toString(36)}`;
}

/**
 * Best-effort mapping of raw resume text (already extracted from PDF/DOCX)
 * into the canonical structured Resume.
 *
 * This is intentionally heuristic — layout information is lost once text is
 * extracted, so the result may need light manual correction in the editor.
 * The goal is to get ~80% right automatically and let the user fix the rest.
 */

const SECTION_PATTERNS: {
  section: keyof Pick<Resume, "summary" | "experience" | "education" | "projects" | "skills">;
  re: RegExp;
}[] = [
  { section: "summary", re: /^\s*(professional\s+)?(summary|profile|objective|about( me)?)\s*[:#]?\s*$/i },
  { section: "experience", re: /^\s*(work\s+|professional\s+)?(experience|employment|work history)\s*[:#]?\s*$/i },
  { section: "education", re: /^\s*education\s*[:#]?\s*$/i },
  { section: "projects", re: /^\s*projects?\s*[:#]?\s*$/i },
  { section: "skills", re: /^\s*(technical\s+)?(skills|competencies|technologies|core competencies)\s*[:#]?\s*$/i },
];

const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
const PHONE_RE = /(\(?\+?\d[\d\s().\-/]{6,}\d\)?)/;
const URL_RE = /(https?:\/\/[^\s]+|(?:www\.)[^\s]+|linkedin\.com\/[^\s]+)/i;

interface RawBlock {
  section: keyof Pick<Resume, "summary" | "experience" | "education" | "projects" | "skills">;
  lines: string[];
}

function splitBlocks(lines: string[]): { header: string[]; blocks: RawBlock[] } {
  const header: string[] = [];
  const blocks: RawBlock[] = [];
  let current: RawBlock | null = null;

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;

    let matched: RawBlock["section"] | null = null;
    for (const p of SECTION_PATTERNS) {
      if (p.re.test(line)) {
        matched = p.section;
        break;
      }
    }

    if (matched) {
      if (current) blocks.push(current);
      current = { section: matched, lines: [] };
    } else if (current) {
      current.lines.push(line);
    } else {
      header.push(line);
    }
  }
  if (current) blocks.push(current);
  return { header, blocks };
}

function parseHeader(lines: string[]): Resume["contact"] {
  const contact: Resume["contact"] = {
    name: "",
    title: "",
    email: "",
    phone: "",
    location: "",
    website: "",
    linkedin: "",
  };
  const rest: string[] = [];

  const LOC_RE = /([A-Za-z][\w.\-' ]+,\s+[A-Z]{2}(\s+\d{5})?)/;

  for (const line of lines) {
    let leftover = line;

    const email = leftover.match(EMAIL_RE);
    if (email) {
      contact.email = contact.email || email[0];
      leftover = leftover.replace(email[0], " ");
    }
    const phone = leftover.match(PHONE_RE);
    if (phone) {
      contact.phone = contact.phone || phone[0];
      leftover = leftover.replace(phone[0], " ");
    }
    const url = leftover.match(URL_RE);
    if (url) {
      if (url[0].toLowerCase().includes("linkedin")) {
        contact.linkedin = contact.linkedin || url[0].replace(/^https?:\/\//, "");
      } else {
        contact.website = contact.website || url[0];
      }
      leftover = leftover.replace(url[0], " ");
    }
    const loc = leftover.match(LOC_RE);
    if (loc && !contact.location) {
      contact.location = loc[1];
      leftover = leftover.replace(loc[1], " ");
    }

    const cleaned = leftover
      .replace(/[|•·;]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (cleaned) rest.push(cleaned);
  }

  // Name = first remaining, Title = second remaining (best effort)
  if (rest.length > 0) contact.name = rest[0].trim();
  if (rest.length > 1) contact.title = rest.slice(1).join(" ").trim().slice(0, 80);

  return contact;
}

function isBullet(line: string) {
  return /^\s*([•·\-\–—*]|\d{1,2}[.\)])\s+/.test(line);
}

function stripBullet(line: string) {
  return line.replace(/^\s*([•·\-\–—*]|\d{1,2}[.\)])\s+/, "").trim();
}

function parseDate(line: string): string[] {
  // Matches "2019 - 2022", "2019–2022", "Jun 2019 to Present", "2019 Present"
  const re = /(\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)?\.?\s*\d{4})\s*(?:[-–—\s]|to)\s*(Present|Current|((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)?\.?\s*\d{4}))/i;
  const m = line.match(re);
  if (m) return [m[1].trim(), m[2].trim()];
  return [];
}

function parseExperience(lines: string[]): Resume["experience"] {
  const result: Resume["experience"] = [];
  let entry: Resume["experience"][0] | null = null;
  // A pending header is a non-bullet, non-date line awaiting a following date line.
  let pendingHeader: string | null = null;

  const flush = () => {
    if (entry) {
      if (!entry.role && pendingHeader) entry.role = pendingHeader;
      result.push(entry);
    }
    entry = null;
    pendingHeader = null;
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;

    if (isBullet(line)) {
      const text = stripBullet(line);
      if (text) {
        if (entry) entry.bullets.push(text);
        else if (pendingHeader) {
          // A bullet arrived before any date — start an entry with the pending header.
          flush();
          entry = {
            id: genId("exp"),
            company: "",
            role: pendingHeader,
            startDate: "",
            endDate: "",
            bullets: [text],
          };
          pendingHeader = null;
        }
      }
      continue;
    }

    const dates = parseDate(line);
    if (dates.length === 2) {
      // A date line completes an entry header.
      const rest = line
        .replace(dates[0], "")
        .replace(dates[1], "")
        .replace(/\s+/g, " ")
        .trim();
      const headerText = (pendingHeader ? pendingHeader : rest).trim();
      flush();
      entry = {
        id: genId("exp"),
        company: "",
        role: "",
        startDate: dates[0],
        endDate: dates[1],
        bullets: [],
      };
      const parts = headerText.split(/[|–—]|\s+-\s+/).map((s) => s.trim()).filter(Boolean);
      if (parts.length >= 2) {
        entry.role = parts[0];
        entry.company = parts.slice(1).join(" ");
      } else {
        entry.role = headerText;
      }
      pendingHeader = null;
    } else {
      // A non-bullet, non-date line — treat as an entry header awaiting dates.
      if (entry && entry.role && !entry.startDate && pendingHeader === null) {
        // Mid-description text; hold it as a candidate header for the next date.
        pendingHeader = line;
      } else {
        pendingHeader = pendingHeader ? pendingHeader + " " + line : line;
      }
    }
  }
  flush();

  return result.filter(
    (e) => e.company.trim() || e.role.trim() || e.bullets.length > 0,
  );
}

function parseEducation(lines: string[]): Resume["education"] {
  const result: Resume["education"] = [];
  for (const line of lines) {
    const dates = parseDate(line);
    const rest = line
      .replace(dates[0] || "", "")
      .replace(dates[1] || "", "")
      .replace(/[|–—-]+/g, " ")
      .replace(/[,\s]+$/, "")
      .replace(/\s+/g, " ")
      .trim();
    if (!rest) continue;
    const edu: Resume["education"][0] = {
      id: genId("edu"),
      institution: rest,
      degree: "",
      detail: "",
    };
    if (dates[0]) edu.startDate = dates[0];
    if (dates[1]) edu.endDate = dates[1];
    // Detect degree either AFTER the institution ("State U, B.S. Computer Science")
    // or BEFORE it ("B.S. Computer Science, State U").
    const DEG = "B\\.?S\\.?|B\\.?A\\.?|M\\.?S\\.?|M\\.?A\\.?|MBA|MEng|Ph\\.?D\\.?|Associate|Bachelor|Master|Doctorate";
    const after = rest.match(new RegExp(`^(.*?),?\\s+(${DEG})[^,]*$`, "i"));
    if (after) {
      edu.institution = after[1].trim().replace(/,+$/, "").trim();
      edu.degree = after[2].trim();
    } else {
      const before = rest.match(new RegExp(`^((?:${DEG})[^,]*),\\s*(.+)$`, "i"));
      if (before) {
        edu.degree = before[1].trim();
        edu.institution = before[2].trim();
      }
    }
    result.push(edu);
  }
  return result;
}

function parseProjects(lines: string[]): Resume["projects"] {
  const result: Resume["projects"] = [];
  let cur: Resume["projects"][0] | null = null;
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    if (isBullet(line)) {
      const text = stripBullet(line);
      if (cur) cur.bullets.push(text);
      else cur = { id: genId("proj"), name: text, bullets: [] };
    } else {
      if (cur) result.push(cur);
      const url = line.match(URL_RE);
      cur = {
        id: genId("proj"),
        name:
          line.replace(url ? url[0] : "", "").replace(/[-|•]\s*$/, "").trim() ||
          line,
        link: url ? url[0] : undefined,
        bullets: [],
      };
    }
  }
  if (cur) result.push(cur);
  return result;
}

function parseSkills(lines: string[]): Resume["skills"] {
  const result: Resume["skills"] = [];
  let group: Resume["skills"][0] | null = null;
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    if (/:\s*$/.test(line) || (line.length < 40 && !line.includes(","))) {
      if (group) result.push(group);
      group = { id: genId("skill"), name: line.replace(/:$/, "").trim(), items: [] };
    } else {
      const items = line
        .split(/[,•·|;]/)
        .map((s) => s.trim())
        .filter((s) => s.length > 0 && s.length < 40);
      if (!group) group = { id: genId("skill"), name: "Skills", items: [] };
      group.items.push(...items);
    }
  }
  if (group) result.push(group);
  if (result.length === 0) {
    const items = lines
      .join(",")
      .split(/[,•·|;\n]/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && s.length < 40);
    if (items.length) result.push({ id: genId("skill"), name: "Skills", items });
  }
  return result;
}

export function structureResume(text: string): Resume {
  const lines = text.split(/\r?\n/);
  const { header, blocks } = splitBlocks(lines);

  const contact = parseHeader(header);
  let summary = "";
  const experience: Resume["experience"] = [];
  const education: Resume["education"] = [];
  const projects: Resume["projects"] = [];
  const skills: Resume["skills"] = [];

  for (const block of blocks) {
    switch (block.section) {
      case "summary":
        summary = block.lines.join(" ").trim();
        break;
      case "experience":
        experience.push(...parseExperience(block.lines));
        break;
      case "education":
        education.push(...parseEducation(block.lines));
        break;
      case "projects":
        projects.push(...parseProjects(block.lines));
        break;
      case "skills":
        skills.push(...parseSkills(block.lines));
        break;
    }
  }

  return {
    contact,
    summary,
    experience,
    education,
    projects,
    skills,
    additionalSections: [],
  };
}


