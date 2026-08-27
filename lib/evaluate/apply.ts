import type { Resume } from "@/lib/types";
import type { Suggestion } from "./types";

function setByKey(obj: unknown, key: string, value: string): void {
  (obj as Record<string, string>)[key] = value;
}

/**
 * Applies a suggestion's proposed value to a Resume (used by the Accept button).
 * Only scalar/field-based suggestions are auto-applicable; others return the
 * resume unchanged (the user handles them manually in the editor).
 */
export function applySuggestion(
  resume: Resume,
  suggestion: Suggestion,
): Resume {
  const out = structuredClone(resume);
  const f = suggestion.field;
  if (!f || suggestion.proposed == null) return out;

  switch (f.type) {
    case "contact":
      setByKey(out.contact, f.field, suggestion.proposed);
      break;
    case "summary":
      out.summary = suggestion.proposed;
      break;
    case "experience": {
      const item = out.experience[f.index];
      if (item) {
        if (f.field === "bullets" && suggestion.bulletIndex != null) {
          if (item.bullets[suggestion.bulletIndex] != null) {
            item.bullets[suggestion.bulletIndex] = suggestion.proposed ?? "";
          }
        } else {
          setByKey(item, f.field, suggestion.proposed ?? "");
        }
      }
      break;
    }
    case "education": {
      const item = out.education[f.index];
      if (item) setByKey(item, f.field, suggestion.proposed ?? "");
      break;
    }
    case "project": {
      const item = out.projects[f.index];
      if (item) {
        if (f.field === "bullets" && suggestion.bulletIndex != null) {
          if (item.bullets[suggestion.bulletIndex] != null) {
            item.bullets[suggestion.bulletIndex] = suggestion.proposed ?? "";
          }
        } else {
          setByKey(item, f.field, suggestion.proposed ?? "");
        }
      }
      break;
    }
    case "skills": {
      const item = out.skills[f.index];
      // `items` is an array that we can't safely overwrite from a single string;
      // skip auto-apply so Accept just marks it and the user edits manually.
      if (item && f.field !== "items") {
        setByKey(item, f.field, suggestion.proposed ?? "");
      }
      break;
    }
  }
  return out;
}
