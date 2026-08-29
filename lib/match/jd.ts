import type { Resume } from "@/lib/types";

/**
 * Deterministic résumé ↔ job-description matching.
 *
 * For each skill in a curated vocabulary that the JD asks for, we check whether
 * the résumé demonstrates it — explicitly in the Skills section, in Experience/
 * Projects, or only mentioned in passing. The result is reproducible (same
 * inputs → same output) and every verdict is traceable to where the term was
 * (or wasn't) found. Client-safe: pure string logic, no dependencies.
 */

export interface MatchTerm {
  term: string;
  status: "matched" | "partial" | "missing";
  where?: string;
}

export interface MatchResult {
  score: number; // 0..100
  matched: MatchTerm[];
  partial: MatchTerm[];
  missing: MatchTerm[];
  total: number;
}

interface VocabEntry {
  term: string;
  aliases?: string[];
}

// Curated skills vocabulary. Only terms the JD actually mentions are scored,
// so breadth here just widens what we can recognise — it never adds noise.
const SKILL_VOCAB: VocabEntry[] = [
  // Languages
  { term: "Python" }, { term: "JavaScript", aliases: ["js"] }, { term: "TypeScript", aliases: ["ts"] },
  { term: "Java" }, { term: "C++", aliases: ["cpp"] }, { term: "C#", aliases: ["c-sharp", "csharp"] },
  { term: "C" }, { term: "Go", aliases: ["golang"] }, { term: "Rust" }, { term: "Ruby" },
  { term: "PHP" }, { term: "Swift" }, { term: "Kotlin" }, { term: "Dart" }, { term: "Scala" },
  { term: "R" }, { term: "MATLAB" }, { term: "SQL" }, { term: "Bash", aliases: ["shell scripting"] },
  // Frontend
  { term: "React", aliases: ["react.js", "reactjs"] }, { term: "Next.js", aliases: ["nextjs"] },
  { term: "Vue", aliases: ["vue.js", "vuejs"] }, { term: "Angular" }, { term: "Svelte" },
  { term: "HTML" }, { term: "CSS" }, { term: "Tailwind", aliases: ["tailwindcss"] },
  { term: "Redux" }, { term: "React Native" }, { term: "Flutter" },
  // Backend
  { term: "Node.js", aliases: ["nodejs", "node"] }, { term: "Express", aliases: ["express.js"] },
  { term: "Django" }, { term: "Flask" }, { term: "FastAPI" }, { term: "Spring", aliases: ["spring boot"] },
  { term: "Laravel" }, { term: "Rails", aliases: ["ruby on rails"] }, { term: ".NET", aliases: ["dotnet", "asp.net"] },
  { term: "GraphQL" }, { term: "REST", aliases: ["rest api", "rest apis", "restful"] }, { term: "gRPC" },
  { term: "Microservices" },
  // Databases
  { term: "PostgreSQL", aliases: ["postgres"] }, { term: "MySQL" }, { term: "MongoDB", aliases: ["mongo"] },
  { term: "Redis" }, { term: "SQLite" }, { term: "Elasticsearch" }, { term: "DynamoDB" },
  { term: "Firebase" }, { term: "Cassandra" }, { term: "Oracle" },
  // Cloud / DevOps
  { term: "AWS", aliases: ["amazon web services"] }, { term: "Azure" }, { term: "GCP", aliases: ["google cloud"] },
  { term: "Docker" }, { term: "Kubernetes", aliases: ["k8s"] }, { term: "Terraform" },
  { term: "CI/CD", aliases: ["ci-cd", "continuous integration"] }, { term: "Jenkins" },
  { term: "GitHub Actions" }, { term: "Linux" }, { term: "Nginx" }, { term: "Serverless" },
  { term: "Git" }, { term: "Ansible" },
  // Data / ML / AI
  { term: "Machine Learning", aliases: ["ml"] }, { term: "Deep Learning" },
  { term: "PyTorch" }, { term: "TensorFlow" }, { term: "scikit-learn", aliases: ["sklearn"] },
  { term: "pandas" }, { term: "NumPy" }, { term: "NLP", aliases: ["natural language processing"] },
  { term: "Computer Vision" }, { term: "LLM", aliases: ["large language model", "llms"] },
  { term: "LangChain" }, { term: "Transformers" }, { term: "Hugging Face", aliases: ["huggingface"] },
  { term: "RAG", aliases: ["retrieval-augmented generation", "retrieval augmented generation"] },
  { term: "Data Analysis" }, { term: "Spark", aliases: ["apache spark"] }, { term: "Kafka" },
  { term: "Airflow" }, { term: "ETL" }, { term: "Data Visualization" }, { term: "Tableau" },
  { term: "Power BI", aliases: ["powerbi"] }, { term: "Jupyter" }, { term: "OpenCV" },
  // CS fundamentals / methods
  { term: "Data Structures" }, { term: "Algorithms" }, { term: "OOP", aliases: ["object-oriented"] },
  { term: "System Design" }, { term: "Agile", aliases: ["scrum"] }, { term: "TDD", aliases: ["test-driven"] },
  { term: "Unit Testing", aliases: ["unit tests"] }, { term: "Design Patterns" },
  // Soft skills
  { term: "Communication" }, { term: "Leadership" }, { term: "Teamwork", aliases: ["collaboration"] },
  { term: "Problem Solving", aliases: ["problem-solving"] }, { term: "Mentoring", aliases: ["mentorship"] },
];

/**
 * Whether `text` mentions `term`. Boundaries treat +, # as part of a token (so
 * "c" doesn't match inside "c++"), but NOT "." — so a term at the end of a
 * sentence ("Machine Learning.") still matches, while dotted terms like
 * "node.js" work because the dot is literal inside the escaped term.
 */
function mentions(text: string, term: string): boolean {
  const escaped = term.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?:^|[^a-z0-9+#])${escaped}(?:[^a-z0-9+#]|$)`, "i").test(text);
}

export function matchJobDescription(resume: Resume, jd: string): MatchResult {
  const jdText = ` ${jd.toLowerCase()} `;
  const skillsText = ` ${resume.skills.flatMap((s) => s.items).join(" ").toLowerCase()} `;
  const experienceText = ` ${[
    ...resume.experience.flatMap((e) => [e.role, e.company, ...e.bullets]),
    ...resume.projects.flatMap((p) => [p.name, p.description ?? "", ...p.bullets]),
  ].join(" ").toLowerCase()} `;
  const anyText = ` ${skillsText} ${experienceText} ${resume.summary.toLowerCase()} ${resume.additionalSections
    .flatMap((s) => s.bullets)
    .join(" ")
    .toLowerCase()} `;

  const matched: MatchTerm[] = [];
  const partial: MatchTerm[] = [];
  const missing: MatchTerm[] = [];

  for (const entry of SKILL_VOCAB) {
    const forms = [entry.term, ...(entry.aliases ?? [])];
    if (!forms.some((f) => mentions(jdText, f))) continue; // JD doesn't ask for it

    const inSkills = forms.some((f) => mentions(skillsText, f));
    const inExperience = forms.some((f) => mentions(experienceText, f));
    const inAny = forms.some((f) => mentions(anyText, f));

    if (inSkills || inExperience) {
      matched.push({ term: entry.term, status: "matched", where: inSkills ? "listed in skills" : "shown in experience" });
    } else if (inAny) {
      partial.push({ term: entry.term, status: "partial", where: "mentioned only in passing" });
    } else {
      missing.push({ term: entry.term, status: "missing" });
    }
  }

  const total = matched.length + partial.length + missing.length;
  const score = total
    ? Math.round(((matched.length + partial.length * 0.5) / total) * 100)
    : 0;

  return { score, matched, partial, missing, total };
}
