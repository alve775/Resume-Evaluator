import type {
  Resume,
  Contact,
  Experience,
  Education,
  Project,
  SkillCategory,
  AdditionalSection,
} from "@/lib/types";
import { emptyResume } from "@/lib/types";
import {
  chatJSONWithStatus,
  stripJsonFences,
  type ChatMessage,
} from "@/lib/llm/client";

/**
 * LLM-based resume *structuring*.
 *
 * Turns the raw text extracted from a PDF/DOCX into the canonical structured
 * `Resume`. Unlike the heuristic regex parser (lib/parse/structure.ts), this
 * understands arbitrary/compound section headings ("INDUSTRIAL EXPERIENCE",
 * "SELECTED PROJECTS", "RESEARCH & PUBLICATIONS", "ACHIEVEMENTS, LEADERSHIP &
 * LANGUAGES", ...) and won't spill one section's content into another.
 *
 * Returns `null` (never throws) when the provider is unavailable or the output
 * can't be validated, so the caller can fall back to the regex parser.
 */

const SYSTEM_PROMPT = `You are a strictly verbatim resume parser. You are given the raw text of a resume (extracted from a PDF or DOCX, so layout and column order may be imperfect). Convert it into a single JSON object with EXACTLY this shape and nothing else (no markdown, no commentary):

{
  "contact": {
    "name": "",       // the person's full name ONLY (not a document title like "General Technical CV")
    "title": "",      // headline / role, e.g. "Software Engineer". "" if none.
    "email": "",
    "phone": "",
    "location": "",
    "website": "",     // personal site / GitHub, "" if none
    "linkedin": ""     // linkedin url or handle, "" if none
  },
  "summary": "",        // the professional summary/profile/objective paragraph, "" if none
  "experience": [
    { "company": "", "role": "", "location": "", "startDate": "", "endDate": "", "bullets": ["", ""] }
  ],
  "education": [
    { "institution": "", "degree": "", "startDate": "", "endDate": "", "detail": "" }
  ],
  "projects": [
    { "name": "", "description": "", "link": "", "bullets": ["", ""] }
  ],
  "skills": [
    { "name": "", "items": ["", ""] }   // "name" is the group label e.g. "Tools"; "items" the individual skills
  ],
  "additionalSections": [
    { "heading": "", "bullets": ["", ""] }  // any section that is not one of the above
  ]
}

CRITICAL RULES:
- STRICTLY VERBATIM EXTRACTION ONLY: DO NOT rewrite, improve, polish, summarize, or enhance ANY text.
- Every single bullet point, summary, job description, and title MUST be copied 100% word-for-word exactly as written in the resume text.
- DO NOT add action verbs. DO NOT add metrics or numbers that are not in the text. DO NOT fix grammar or rephrase sentences.
- Map EVERY section by meaning: e.g. "Industrial Experience"/"Work History" -> experience; "Selected Projects" -> projects.
- "skills" is ONLY for actual skills/technologies/tools/competencies (e.g. "Programming", "Frameworks", "Tools").
- Any section that is not contact/summary/experience/education/projects/skills goes in "additionalSections" as its own entry — "Research & Publications", "Achievements"/"Awards", "Leadership"/"Activities", "Certifications", "Languages", "Volunteering", etc. Set "heading" to the section's title verbatim, and "bullets" to its entries verbatim.
- "name" is the human's name only.
- Remove page furniture: page numbers ("1 of 1", "Page 2"), headers/footers repeated across pages.
- For experience/projects, split into bullet points; keep each bullet exactly as written.
- Omit sections that don't exist by returning an empty array (or "" for strings).

Return ONLY the JSON object.`;

function buildUserPrompt(text: string): string {
  return `Extract this resume text verbatim into the JSON described above. Do NOT rewrite or improve any text. Copy word-for-word.\n\nRESUME TEXT:\n"""\n${text}\n"""`;
}

let uid = 0;
function genId(prefix: string): string {
  return `${prefix}-${++uid}-${Date.now().toString(36)}`;
}

const str = (v: unknown, fallback = ""): string =>
  typeof v === "string" ? v.trim() : fallback;

const strArray = (v: unknown): string[] =>
  Array.isArray(v)
    ? v.map((x) => str(x)).filter((s) => s.length > 0)
    : [];

function asRecord(v: unknown): Record<string, unknown> {
  return v && typeof v === "object" ? (v as Record<string, unknown>) : {};
}

function toContact(v: unknown): Contact {
  const o = asRecord(v);
  const contact: Contact = {
    name: str(o.name),
    title: str(o.title),
    email: str(o.email),
    phone: str(o.phone),
    location: str(o.location),
  };
  const website = str(o.website);
  const linkedin = str(o.linkedin);
  if (website) contact.website = website;
  if (linkedin) contact.linkedin = linkedin;
  return contact;
}

function toExperience(v: unknown): Experience[] {
  if (!Array.isArray(v)) return [];
  const out: Experience[] = [];
  for (const raw of v) {
    const o = asRecord(raw);
    const item: Experience = {
      id: genId("exp"),
      company: str(o.company),
      role: str(o.role),
      startDate: str(o.startDate),
      endDate: str(o.endDate),
      bullets: strArray(o.bullets),
    };
    const location = str(o.location);
    if (location) item.location = location;
    if (item.company || item.role || item.bullets.length) out.push(item);
  }
  return out;
}

function toEducation(v: unknown): Education[] {
  if (!Array.isArray(v)) return [];
  const out: Education[] = [];
  for (const raw of v) {
    const o = asRecord(raw);
    const item: Education = {
      id: genId("edu"),
      institution: str(o.institution),
      degree: str(o.degree),
    };
    const startDate = str(o.startDate);
    const endDate = str(o.endDate);
    const detail = str(o.detail);
    if (startDate) item.startDate = startDate;
    if (endDate) item.endDate = endDate;
    if (detail) item.detail = detail;
    if (item.institution || item.degree) out.push(item);
  }
  return out;
}

function toProjects(v: unknown): Project[] {
  if (!Array.isArray(v)) return [];
  const out: Project[] = [];
  for (const raw of v) {
    const o = asRecord(raw);
    const item: Project = {
      id: genId("proj"),
      name: str(o.name),
      bullets: strArray(o.bullets),
    };
    const description = str(o.description);
    const link = str(o.link);
    if (description) item.description = description;
    if (link) item.link = link;
    if (item.name || item.bullets.length) out.push(item);
  }
  return out;
}

function toSkills(v: unknown): SkillCategory[] {
  if (!Array.isArray(v)) return [];
  const out: SkillCategory[] = [];
  for (const raw of v) {
    const o = asRecord(raw);
    const items = strArray(o.items);
    const name = str(o.name);
    if (!name && items.length === 0) continue;
    out.push({ id: genId("skill"), name: name || "Skills", items });
  }
  return out;
}

function toAdditionalSections(v: unknown): AdditionalSection[] {
  if (!Array.isArray(v)) return [];
  const out: AdditionalSection[] = [];
  for (const raw of v) {
    const o = asRecord(raw);
    const heading = str(o.heading);
    const bullets = strArray(o.bullets);
    if (!heading || bullets.length === 0) continue;
    out.push({ id: genId("sec"), heading, bullets });
  }
  return out;
}

/** Does the parsed resume have enough real content to be usable? */
function hasContent(r: Resume): boolean {
  return Boolean(
    r.contact.name ||
      r.contact.email ||
      r.summary ||
      r.experience.length ||
      r.education.length ||
      r.projects.length ||
      r.skills.length,
  );
}

function parseResumeJson(rawText: string): Resume | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(stripJsonFences(rawText));
  } catch {
    return null;
  }
  const o = asRecord(parsed);
  const resume: Resume = {
    ...emptyResume(),
    contact: toContact(o.contact),
    summary: str(o.summary),
    experience: toExperience(o.experience),
    education: toEducation(o.education),
    projects: toProjects(o.projects),
    skills: toSkills(o.skills),
    additionalSections: toAdditionalSections(o.additionalSections),
  };
  return hasContent(resume) ? resume : null;
}

/**
 * Structure raw resume text with the configured LLM. Returns `null` on any
 * failure so the caller can fall back to the heuristic regex parser.
 */
export interface LLMStructureResult {
  resume: Resume | null;
  /** Safe provider status for the UI; excludes user data and secrets. */
  detail?: string;
}

export async function structureResumeWithLLM(
  text: string,
): Promise<LLMStructureResult> {
  const messages: ChatMessage[] = [
    { role: "system", content: SYSTEM_PROMPT },
    { role: "user", content: buildUserPrompt(text) },
  ];
  const result = await chatJSONWithStatus(messages, undefined, 0.0);
  if (!result.content) return { resume: null, detail: result.detail };
  const resume = parseResumeJson(result.content);
  return resume
    ? { resume }
    : { resume: null, detail: "The LLM returned an invalid resume structure." };
}
