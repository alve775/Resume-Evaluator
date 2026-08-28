import type { Resume, SkillCategory } from "@/lib/types";
import type { Suggestion } from "./types";

function setByKey(obj: unknown, key: string, value: string): void {
  (obj as Record<string, string>)[key] = value;
}

/**
 * Tries to find and replace `original` text with `proposed` text in bullet
 * arrays across the resume (case-insensitive and substring match).
 */
function findAndReplaceBullet(resume: Resume, original: string, proposed: string): boolean {
  const target = (original || "").trim().toLowerCase();
  if (!target) return false;

  for (const e of resume.experience) {
    const idx = e.bullets.findIndex((b) => {
      const bt = b.trim().toLowerCase();
      return bt === target || bt.includes(target) || target.includes(bt);
    });
    if (idx !== -1) {
      e.bullets[idx] = proposed;
      return true;
    }
  }
  for (const p of resume.projects) {
    const idx = p.bullets.findIndex((b) => {
      const bt = b.trim().toLowerCase();
      return bt === target || bt.includes(target) || target.includes(bt);
    });
    if (idx !== -1) {
      p.bullets[idx] = proposed;
      return true;
    }
  }
  for (const sec of resume.additionalSections) {
    const idx = sec.bullets.findIndex((b) => {
      const bt = b.trim().toLowerCase();
      return bt === target || bt.includes(target) || target.includes(bt);
    });
    if (idx !== -1) {
      sec.bullets[idx] = proposed;
      return true;
    }
  }
  return false;
}

/**
 * Tries to find and replace `original` text with `proposed` in the summary field.
 */
function findAndReplaceSummary(resume: Resume, original: string, proposed: string): boolean {
  if (!original) return false;
  const target = original.trim().toLowerCase();
  const sum = resume.summary.trim().toLowerCase();
  if (sum === target || sum.includes(target) || target.includes(sum)) {
    resume.summary = proposed;
    return true;
  }
  return false;
}

/**
 * Parse a multi-line or comma-separated skills proposal into structured SkillCategory array.
 */
function parseSkillsProposal(proposed: string): SkillCategory[] {
  const lines = proposed.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const categories: SkillCategory[] = [];
  let currentCat: SkillCategory = { id: `skill-${Date.now()}-1`, name: "Skills", items: [] };

  for (const line of lines) {
    // Check for "Category: item1, item2" pattern
    const colonIdx = line.indexOf(":");
    if (colonIdx > 0 && colonIdx < 30) {
      const name = line.slice(0, colonIdx).replace(/^[-•*]\s*/, "").trim();
      const items = line.slice(colonIdx + 1).split(/[,;]/).map((s) => s.trim()).filter(Boolean);
      if (name && items.length > 0) {
        categories.push({ id: `skill-${Date.now()}-${categories.length + 1}`, name, items });
        continue;
      }
    }
    // Comma-separated fallback
    const commaItems = line.replace(/^[-•*]\s*/, "").split(/[,;]/).map((s) => s.trim()).filter(Boolean);
    if (commaItems.length > 0) {
      currentCat.items.push(...commaItems);
    }
  }

  if (categories.length > 0) return categories;
  if (currentCat.items.length > 0) return [currentCat];
  return [];
}

/**
 * Applies a suggestion's proposed value to a Resume.
 */
export function applySuggestion(
  resume: Resume,
  suggestion: Suggestion,
): Resume {
  const out = structuredClone(resume);
  if (suggestion.proposed == null || !suggestion.proposed.trim()) return out;
  const proposed = suggestion.proposed.trim();
  const f = suggestion.field;

  // 1. Direct field-ref path
  if (f) {
    switch (f.type) {
      case "contact":
        setByKey(out.contact, f.field, proposed);
        return out;
      case "summary":
        out.summary = proposed;
        return out;
      case "experience": {
        const item = out.experience[f.index ?? 0];
        if (item) {
          if (f.field === "bullets") {
            if (suggestion.bulletIndex != null && item.bullets[suggestion.bulletIndex] != null) {
              item.bullets[suggestion.bulletIndex] = proposed;
              return out;
            }
            if (suggestion.original && findAndReplaceBullet(out, suggestion.original, proposed)) {
              return out;
            }
            if (item.bullets.length > 0) {
              item.bullets[0] = proposed;
            } else {
              item.bullets.push(proposed);
            }
            return out;
          } else {
            setByKey(item, f.field, proposed);
            return out;
          }
        }
        break;
      }
      case "education": {
        const item = out.education[f.index ?? 0];
        if (item) {
          setByKey(item, f.field, proposed);
          return out;
        }
        break;
      }
      case "project": {
        const item = out.projects[f.index ?? 0];
        if (item) {
          if (f.field === "bullets") {
            if (suggestion.bulletIndex != null && item.bullets[suggestion.bulletIndex] != null) {
              item.bullets[suggestion.bulletIndex] = proposed;
              return out;
            }
            if (suggestion.original && findAndReplaceBullet(out, suggestion.original, proposed)) {
              return out;
            }
            item.bullets.push(proposed);
            return out;
          } else {
            setByKey(item, f.field, proposed);
            return out;
          }
        }
        break;
      }
      case "skills": {
        const item = out.skills[f.index ?? 0];
        if (item && f.field !== "items") {
          setByKey(item, f.field, proposed);
          return out;
        }
        break;
      }
    }
  }

  // 2. Exact or fuzzy text match across the resume
  if (suggestion.original) {
    if (findAndReplaceSummary(out, suggestion.original, proposed)) return out;
    if (findAndReplaceBullet(out, suggestion.original, proposed)) return out;
    for (const key of Object.keys(out.contact) as (keyof typeof out.contact)[]) {
      const origVal = out.contact[key];
      if (origVal && origVal.trim().toLowerCase() === suggestion.original.trim().toLowerCase()) {
        (out.contact as unknown as Record<string, string>)[key] = proposed;
        return out;
      }
    }
  }

  // 3. Smart semantic fallback based on section & title/content
  const section = (suggestion.section || "").toLowerCase();
  const title = (suggestion.title || "").toLowerCase();
  const reason = (suggestion.reason || "").toLowerCase();

  // Contact section or contact-related fields
  if (
    section === "contact" ||
    title.includes("linkedin") ||
    title.includes("email") ||
    title.includes("phone") ||
    title.includes("website") ||
    title.includes("github") ||
    title.includes("contact")
  ) {
    if (proposed.includes("linkedin.com") || title.includes("linkedin") || reason.includes("linkedin")) {
      out.contact.linkedin = proposed;
      return out;
    }
    if (
      proposed.includes("github.com") ||
      title.includes("github") ||
      title.includes("website") ||
      title.includes("portfolio") ||
      proposed.startsWith("http")
    ) {
      out.contact.website = proposed;
      return out;
    }
    if (proposed.includes("@") || title.includes("email")) {
      out.contact.email = proposed;
      return out;
    }
    if (/^[\d\s()+\-.\/]{7,}$/.test(proposed) || title.includes("phone")) {
      out.contact.phone = proposed;
      return out;
    }
    if (title.includes("location") || title.includes("address")) {
      out.contact.location = proposed;
      return out;
    }
    if (title.includes("headline") || title.includes("title")) {
      out.contact.title = proposed;
      return out;
    }
  }

  // Summary section
  if (section === "summary" || title.includes("summary") || title.includes("profile")) {
    out.summary = proposed;
    return out;
  }

  // Skills section
  if (section === "skills" || title.includes("skills")) {
    const parsedSkills = parseSkillsProposal(proposed);
    if (parsedSkills.length > 0) {
      if (out.skills.length === 0) {
        out.skills = parsedSkills;
      } else {
        for (const cat of parsedSkills) {
          const existing = out.skills.find((s) => s.name.toLowerCase() === cat.name.toLowerCase());
          if (existing) {
            const set = new Set([...existing.items, ...cat.items]);
            existing.items = Array.from(set);
          } else {
            out.skills.push(cat);
          }
        }
      }
      return out;
    }
  }

  // Experience section
  if (section === "experience" || title.includes("experience") || title.includes("bullet")) {
    if (out.experience.length > 0) {
      if (suggestion.original && findAndReplaceBullet(out, suggestion.original, proposed)) return out;
      // If proposed contains bullet points
      const proposedBullets = proposed
        .split(/\r?\n/)
        .map((b) => b.replace(/^[-•*]\s*/, "").trim())
        .filter(Boolean);
      if (proposedBullets.length > 1) {
        out.experience[0].bullets = proposedBullets;
      } else {
        out.experience[0].bullets.push(proposed);
      }
      return out;
    }
  }

  return out;
}
