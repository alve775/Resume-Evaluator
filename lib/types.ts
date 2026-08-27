/**
 * Canonical Resume data model.
 * Every layer (parsing, evaluation, templates, export) works with these types.
 */

export interface Contact {
  name: string;
  title: string; // headline / role
  email: string;
  phone: string;
  location: string;
  website?: string;
  linkedin?: string;
}

export interface Experience {
  id: string;
  company: string;
  role: string;
  location?: string;
  startDate: string;
  endDate: string; // use "Present" for current
  bullets: string[];
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  startDate?: string;
  endDate?: string;
  detail?: string;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  link?: string;
  bullets: string[];
}

export interface SkillCategory {
  id: string;
  name: string; // e.g. "Languages", "Tools", "Frameworks"
  items: string[];
}

/**
 * A section that doesn't fit the core schema — e.g. Publications, Achievements,
 * Awards, Leadership, Certifications, Volunteering. Keeps the resume model open
 * so nothing has to be forced into skills/experience where it doesn't belong.
 */
export interface AdditionalSection {
  id: string;
  heading: string; // the section title, verbatim ("Research & Publications")
  bullets: string[]; // one entry per line/item, kept as written
}

export interface Resume {
  contact: Contact;
  summary: string;
  experience: Experience[];
  education: Education[];
  projects: Project[];
  skills: SkillCategory[];
  additionalSections: AdditionalSection[];
}

/** Create an empty resume (used for editing / fresh starts). */
export function emptyResume(): Resume {
  return {
    contact: { name: "", title: "", email: "", phone: "", location: "" },
    summary: "",
    experience: [],
    education: [],
    projects: [],
    skills: [],
    additionalSections: [],
  };
}

export type ResumeSection = keyof Pick<
  Resume,
  "summary" | "experience" | "education" | "projects" | "skills"
>;

export const SECTION_LABELS: Record<ResumeSection, string> = {
  summary: "Summary",
  experience: "Work Experience",
  education: "Education",
  projects: "Projects",
  skills: "Skills",
};
