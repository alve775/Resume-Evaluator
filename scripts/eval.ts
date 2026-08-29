/**
 * Lean evaluation harness for the résumé-analysis pipeline.
 *
 *   npm run eval
 *
 * Measures the properties that separate an "AI demo" from an engineered system,
 * all offline and deterministic:
 *   1. Score stability   — the same résumé must always yield the same score.
 *   2. Hallucination guard — precision/recall of the fact-preservation check
 *                            on a labelled set of clean vs. fabricated rewrites.
 *   3. JD matching        — sanity of résumé↔job-description skill overlap.
 */
import type { Resume } from "@/lib/types";
import { emptyResume } from "@/lib/types";
import { analyzeEvidence, overallFromEvidence } from "@/lib/evaluate/evidence";
import { verifyRewrite } from "@/lib/evaluate/verify";
import { matchJobDescription } from "@/lib/match/jd";

// ── Fixtures ────────────────────────────────────────────────────────────────
const sampleResume: Resume = {
  ...emptyResume(),
  contact: { name: "Alex Rivera", title: "Software Engineer", email: "alex@example.com", phone: "+1 555 123 4567", location: "Austin, TX" },
  summary: "Backend engineer with 4 years building scalable services. Reduced API latency by 30% and led a team of 5.",
  experience: [
    { id: "e1", company: "Acme Corp", role: "Senior Engineer", startDate: "2021", endDate: "Present", bullets: [
      "Led migration of the billing service to microservices, cutting deploy time by 40%.",
      "Built a caching layer that reduced p99 latency by 30%.",
    ] },
  ],
  education: [{ id: "ed1", institution: "State University", degree: "B.S. Computer Science", startDate: "2015", endDate: "2019" }],
  projects: [{ id: "p1", name: "RAG Chatbot", description: "Python, LangChain, PostgreSQL", bullets: ["Built a retrieval pipeline over 10k documents."] }],
  skills: [{ id: "s1", name: "Backend", items: ["Python", "PostgreSQL", "Docker", "AWS", "REST", "Redis"] }],
  additionalSections: [],
};

// Labelled rewrite pairs: does the guard flag fabricated numbers correctly?
// expected = "unverified" when the rewrite introduces a number absent from the original.
const rewritePairs: { original: string; proposed: string; expected: "safe" | "unverified" }[] = [
  { original: "Managed a team of engineers", proposed: "Led a cross-functional team of engineers", expected: "safe" },
  { original: "Improved API latency by 30%", proposed: "Reduced API latency by 30% through caching", expected: "safe" },
  { original: "Developed a machine learning model for classification", proposed: "Developed an ML classifier that improved accuracy by 35%", expected: "unverified" },
  { original: "Built the onboarding flow", proposed: "Built the onboarding flow, increasing activation by 20%", expected: "unverified" },
  { original: "Wrote documentation for the API", proposed: "Authored comprehensive API documentation", expected: "safe" },
  { original: "Supported customers via email", proposed: "Resolved 500+ customer tickets, cutting response time by half", expected: "unverified" },
  { original: "Refactored the payment module", proposed: "Refactored the payment module for readability", expected: "safe" },
  { original: "Deployed the app to production", proposed: "Deployed the app to 3 regions serving 1M users", expected: "unverified" },
];

// ── Helpers ─────────────────────────────────────────────────────────────────
const pct = (n: number) => `${(n * 100).toFixed(1)}%`;
function line() { console.log("─".repeat(64)); }

// ── 1. Score stability ──────────────────────────────────────────────────────
function evalStability() {
  console.log("\n1. SCORE STABILITY  (same résumé → same score?)");
  line();
  const runs = 10;
  const scores = Array.from({ length: runs }, () => overallFromEvidence(analyzeEvidence(sampleResume)));
  const mean = scores.reduce((a, b) => a + b, 0) / runs;
  const variance = scores.reduce((a, b) => a + (b - mean) ** 2, 0) / runs;
  console.log(`   ${runs} runs → scores: ${[...new Set(scores)].join(", ")}`);
  console.log(`   mean = ${mean.toFixed(2)}   variance = ${variance.toFixed(4)}`);
  console.log(`   ${variance === 0 ? "✓ PASS — perfectly reproducible" : "✗ FAIL — score is not deterministic"}`);
  return variance === 0;
}

// ── 2. Hallucination-guard accuracy ─────────────────────────────────────────
function evalHallucinationGuard() {
  console.log("\n2. HALLUCINATION GUARD  (flags fabricated metrics?)");
  line();
  let tp = 0, fp = 0, fn = 0, tn = 0;
  for (const p of rewritePairs) {
    const got = verifyRewrite(p.original, p.proposed, p.original).status;
    const positive = got === "unverified";
    const shouldBePositive = p.expected === "unverified";
    if (positive && shouldBePositive) tp++;
    else if (positive && !shouldBePositive) fp++;
    else if (!positive && shouldBePositive) fn++;
    else tn++;
    const ok = got === p.expected ? "✓" : "✗";
    console.log(`   ${ok} expected ${p.expected.padEnd(10)} got ${got.padEnd(10)} — "${p.proposed.slice(0, 46)}…"`);
  }
  const precision = tp / (tp + fp || 1);
  const recall = tp / (tp + fn || 1);
  const f1 = (2 * precision * recall) / (precision + recall || 1);
  console.log(`   → precision ${pct(precision)}  recall ${pct(recall)}  F1 ${pct(f1)}  (TP${tp} FP${fp} FN${fn} TN${tn})`);
  return fp === 0 && fn === 0;
}

// ── 3. JD matching ──────────────────────────────────────────────────────────
function evalJdMatch() {
  console.log("\n3. JD MATCHING  (résumé ↔ job description)");
  line();
  const jd = "We're hiring a backend engineer. Required: Python, PostgreSQL, Docker, Kubernetes, AWS, REST APIs. Nice to have: Kafka, machine learning, CI/CD.";
  const r = matchJobDescription(sampleResume, jd);
  console.log(`   JD asks for ${r.total} recognised skills → match score ${r.score}/100`);
  console.log(`   ✓ matched (${r.matched.length}): ${r.matched.map((m) => m.term).join(", ")}`);
  console.log(`   ✕ missing (${r.missing.length}): ${r.missing.map((m) => m.term).join(", ") || "—"}`);
  // Sanity: Python/PostgreSQL/Docker/AWS/REST are in the résumé; Kubernetes/Kafka/ML are not.
  const matchedTerms = new Set(r.matched.map((m) => m.term));
  const missingTerms = new Set(r.missing.map((m) => m.term));
  const ok = matchedTerms.has("Python") && matchedTerms.has("Docker") && missingTerms.has("Kubernetes") && missingTerms.has("Kafka");
  console.log(`   ${ok ? "✓ PASS — matched/missing classified as expected" : "✗ FAIL — unexpected classification"}`);
  return ok;
}

// ── Run ─────────────────────────────────────────────────────────────────────
console.log("\n=== Résumé Evaluator — evaluation harness ===");
const results = [evalStability(), evalHallucinationGuard(), evalJdMatch()];
line();
const passed = results.filter(Boolean).length;
console.log(`\nRESULT: ${passed}/${results.length} checks passed\n`);
process.exit(passed === results.length ? 0 : 1);
