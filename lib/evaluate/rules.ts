import type {
  Evaluation,
  Evaluator,
  Suggestion,
  CategoryScore,
} from "./types";
import type { Resume } from "@/lib/types";

let seq = 0;
function sid() {
  return `sug-${++seq}-${Date.now().toString(36)}`;
}

/**
 * Rule-based resume evaluator.
 * Produces an overall score plus per-category scores and a list of
 * "tracked change"-style suggestions that the UI can accept or reject.
 */
export class RuleBasedEvaluator implements Evaluator {
  async evaluate(resume: Resume): Promise<Evaluation> {
    const suggestions: Suggestion[] = [];
    const categories: CategoryScore[] = [];

    // ---- Contact ----
    const contactNotes: string[] = [];
    const c = resume.contact;
    if (!c.name.trim()) {
      contactNotes.push("No name found.");
      suggestions.push({
        id: sid(),
        section: "contact",
        severity: "error",
        title: "Missing name",
        reason: "Recruiters and ATS need a name to identify you.",
        field: { type: "contact", field: "name" },
      });
    }
    if (!c.email.trim()) {
      contactNotes.push("No email address.");
      suggestions.push({
        id: sid(),
        section: "contact",
        severity: "warning",
        title: "Missing email",
        reason: "An email is a primary way to reach you.",
        field: { type: "contact", field: "email" },
      });
    }
    if (!c.phone.trim()) {
      contactNotes.push("No phone number.");
      suggestions.push({
        id: sid(),
        section: "contact",
        severity: "info",
        title: "Missing phone number",
        reason: "Including a phone number makes it easy to contact you.",
        field: { type: "contact", field: "phone" },
      });
    }
    if (c.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email.trim())) {
      contactNotes.push("Email looks invalid.");
      suggestions.push({
        id: sid(),
        section: "contact",
        severity: "error",
        title: "Invalid email format",
        reason: `"${c.email}" does not look like a valid email address.`,
        original: c.email,
        field: { type: "contact", field: "email" },
      });
    }
    if (c.phone.trim() && !/^[\d\s()+\-.\/]{7,}$/.test(c.phone.trim())) {
      contactNotes.push("Phone number looks incomplete.");
      suggestions.push({
        id: sid(),
        section: "contact",
        severity: "warning",
        title: "Phone number looks too short",
        reason: `"${c.phone}" seems short for a full phone number.`,
        original: c.phone,
        field: { type: "contact", field: "phone" },
      });
    }
    const contactScore =
      contactNotes.length === 0 ? 1 : Math.max(0, 1 - contactNotes.length * 0.25);
    categories.push({
      id: "contact",
      label: "Contact information",
      score: contactScore,
      notes: contactNotes.length ? contactNotes : ["Contact block is complete."],
    });

    // ---- Summary ----
    const summaryNotes: string[] = [];
    const words = resume.summary.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      summaryNotes.push("No summary/profile section found.");
      suggestions.push({
        id: sid(),
        section: "summary",
        severity: "warning",
        title: "Add a professional summary",
        reason:
          "A 2–3 sentence summary at the top gives recruiters an at-a-glance pitch.",
        field: { type: "summary" },
      });
    } else if (words.length > 35) {
      summaryNotes.push(`Summary is ${words.length} words; aim for ~2-3 sentences.`);
      suggestions.push({
        id: sid(),
        section: "summary",
        severity: "info",
        title: "Summary is a little long",
        reason: "Keep the summary tight (roughly 25–35 words).",
      });
    } else if (words.length < 8) {
      summaryNotes.push("Summary is very short.");
      suggestions.push({
        id: sid(),
        section: "summary",
        severity: "info",
        title: "Summary is very short",
        reason: "Consider adding a concrete achievement or focus area.",
      });
    }
    const isFirstPerson = /\b(I|me|my|myself)\b/i.test(resume.summary);
    if (isFirstPerson) {
      summaryNotes.push("Avoid first-person ('I', 'my') in a summary.");
      suggestions.push({
        id: sid(),
        section: "summary",
        severity: "warning",
        title: "Avoid first-person phrasing",
        reason:
          "Resumes should read in implied first person: 'Led...' not 'I led...'.",
      });
    }
    const summaryScore = words.length === 0 ? 0 : isFirstPerson ? 0.55 : 0.95;
    categories.push({
      id: "summary",
      label: "Professional summary",
      score: summaryScore,
      notes: summaryNotes.length ? summaryNotes : ["Summary looks good."],
    });

    // ---- Experience ----
    const expNotes: string[] = [];
    if (resume.experience.length === 0) {
      expNotes.push("No work experience provided.");
      suggestions.push({
        id: sid(),
        section: "experience",
        severity: "warning",
        title: "No work experience",
        reason: "Add at least your most recent roles.",
      });
    } else {
      resume.experience.forEach((e, i) => {
        if (!e.company.trim() || !e.role.trim()) {
          expNotes.push(`Experience #${i + 1}: missing company or role.`);
          suggestions.push({
            id: sid(),
            section: "experience",
            severity: "error",
            title: "Experience entry missing company/role",
            reason: "Each job needs a company and a job title.",
            field: {
              type: "experience",
              index: i,
              field: !e.company.trim() ? "company" : "role",
            },
          });
        }
        if (!e.startDate.trim() || !e.endDate.trim()) {
          expNotes.push(`Experience #${i + 1}: missing dates.`);
          suggestions.push({
            id: sid(),
            section: "experience",
            severity: "warning",
            title: "Experience entry missing dates",
            reason: "Recruiters look for time ranges to gauge seniority.",
            field: {
              type: "experience",
              index: i,
              field: !e.startDate.trim() ? "startDate" : "endDate",
            },
          });
        }
        if (e.bullets.length === 0) {
          expNotes.push(`Experience #${i + 1}: has no bullet points.`);
          suggestions.push({
            id: sid(),
            section: "experience",
            severity: "warning",
            title: `"${e.role || "Role"}" has no bullet points`,
            reason: "Add 3–5 achievement bullets per role, quantified where possible.",
          });
        } else {
          const needsActionVerb = (b: string) => {
            const first = b.trim().toLowerCase();
            return !/^(led|managed|built|created|developed|designed|launched|improved|increased|reduced|achieved|delivered|drove|implemented|coordinated|spearheaded|optimized|grew|owned|shipped|collaborated|trained|mentored)\b/.test(
              first,
            );
          };
          e.bullets.forEach((b, bi) => {
            if (b.trim().length < 25 || needsActionVerb(b)) {
              suggestions.push({
                id: sid(),
                section: "experience",
                severity: "info",
                title: "Revise a bullet point",
                reason: `"${b.trim()}" could start with a strong action verb and measurable outcome.`,
                original: b.trim(),
                field: { type: "experience", index: i, field: "bullets" },
                bulletIndex: bi,
              });
            }
          });
        }
      });
    }
    const expScore = resume.experience.length
      ? Math.max(
          0.3,
          1 -
            resume.experience.reduce((acc, e) => {
              let penalty = 0;
              if (!e.company.trim() || !e.role.trim()) penalty += 0.12;
              if (!e.startDate.trim() || !e.endDate.trim()) penalty += 0.1;
              if (e.bullets.length < 3) penalty += 0.12;
              return acc + penalty;
            }, 0) /
              resume.experience.length,
        )
      : 0;
    categories.push({
      id: "experience",
      label: "Work experience",
      score: expScore,
      notes: expNotes.length ? expNotes : ["Experience section looks strong."],
    });

    // ---- Education ----
    const eduNotes: string[] = [];
    if (resume.education.length === 0) {
      eduNotes.push("No education section.");
      suggestions.push({
        id: sid(),
        section: "education",
        severity: "info",
        title: "Add your education",
        reason: "Include at least your highest degree, unless space is tight.",
      });
    } else {
      resume.education.forEach((ed, i) => {
        if (!ed.institution.trim() || !ed.degree.trim()) {
          eduNotes.push(`Education #${i + 1}: missing institution or degree.`);
          suggestions.push({
            id: sid(),
            section: "education",
            severity: "warning",
            title: "Education entry incomplete",
            reason: "Include the institution and the degree/certification.",
            field: {
              type: "education",
              index: i,
              field: !ed.institution.trim() ? "institution" : "degree",
            },
          });
        }
      });
    }
    const eduScore =
      resume.education.length === 0
        ? 0.4
        : resume.education.some((e) => !e.institution.trim() || !e.degree.trim())
          ? 0.7
          : 1;
    categories.push({
      id: "education",
      label: "Education",
      score: eduScore,
      notes: eduNotes.length ? eduNotes : ["Education section looks good."],
    });

    // ---- Skills ----
    const skillNotes: string[] = [];
    const skillItems = resume.skills.flatMap((s) => s.items).filter(Boolean);
    if (skillItems.length < 4) {
      skillNotes.push(
        `Only ${skillItems.length} skills listed — aim for 6+ relevant skills.`,
      );
      suggestions.push({
        id: sid(),
        section: "skills",
        severity: "warning",
        title: "Add more skills",
        reason: "Most ATS systems match keywords from the skills section.",
      });
    }
    if (resume.skills.some((s) => !s.name.trim())) {
      skillNotes.push("One or more skill groups have no category name.");
      suggestions.push({
        id: sid(),
        section: "skills",
        severity: "info",
        title: "Add a skills category label",
        reason: "Grouping skills (e.g. 'Languages', 'Tools') improves readability.",
      });
    }
    const skillScore =
      skillItems.length === 0 ? 0.3 : skillItems.length >= 6 ? 1 : 0.7;
    categories.push({
      id: "skills",
      label: "Skills",
      score: skillScore,
      notes: skillNotes.length ? skillNotes : ["Skills section is solid."],
    });

    // ---- Overall ----
    const weights: Record<string, number> = {
      contact: 0.25,
      summary: 0.2,
      experience: 0.3,
      education: 0.15,
      skills: 0.1,
    };
    let overall = 0;
    let weightSum = 0;
    for (const cat of categories) {
      const w = weights[cat.id] ?? 0.1;
      overall += cat.score * w;
      weightSum += w;
    }
    overall = (overall / weightSum) * 100;

    return { overall: Math.round(overall), categories, suggestions, engine: "rules" };
  }
}

