import type { AnalysisResult, BulletRewrite, SectionFinding } from "./types";

/**
 * Heuristic, dependency-free analysis engine.
 *
 * This gives you a fully working end-to-end app with zero API keys. When
 * you're ready for real semantic scoring, swap the body of `runAnalysis`
 * for a call to your LLM of choice (Claude, GPT, etc.) inside
 * app/api/analyze/route.ts — the input/output shape (AnalysisResult)
 * is already the contract the UI renders against, so nothing downstream
 * needs to change.
 */

const STOPWORDS = new Set([
  "the","a","an","and","or","but","if","then","of","to","in","on","for","with",
  "is","are","was","were","be","been","being","as","at","by","from","that",
  "this","these","those","it","its","into","your","you","we","our","their",
  "will","shall","can","could","should","would","may","might","must","not",
  "have","has","had","do","does","did","also","etc","per","via","using",
  "including","across","within","about","up","out","over","under","than",
  "so","such","other","any","all","more","most","some","each","which","who",
  "what","when","where","why","how","years","year","strong","looking",
  "experience","familiarity","plus","preferred","required","required.",
  "responsibilities","qualifications","team","join","work","role",
  "need","needs","needed","someone","skilled","skill","skills","ability",
  "able","growing","hiring","candidate","candidates","position",
  "opportunity","opportunities","company","seeking","seek","great",
  "excellent","good","deep","solid","proven","demonstrated","day",
  "days","every","help","helping","build","building","working","new",
  "senior","junior","mid","expertise","requirement","requirements",
  "knowledge","workflow","workflows",
]);

function cleanToken(token: string): string {
  // Strip stray leading/trailing punctuation but keep internal dots/pluses
  // that are meaningful in terms like "node.js" or "c++".
  return token.replace(/^[.+-]+|[.+-]+$/g, "");
}

const SECTION_PATTERNS: { key: string; pattern: RegExp }[] = [
  { key: "Summary / Profile", pattern: /\b(summary|profile|objective)\b/i },
  { key: "Experience", pattern: /\b(experience|employment|work history)\b/i },
  { key: "Education", pattern: /\b(education|academic)\b/i },
  { key: "Skills", pattern: /\b(skills|technologies|tech stack)\b/i },
  { key: "Projects", pattern: /\b(projects?)\b/i },
];

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+.#\s-]/g, " ")
    .split(/\s+/)
    .map((t) => cleanToken(t.trim()))
    .filter((t) => t.length > 2 && !STOPWORDS.has(t));
}

function extractKeywords(jdText: string, limit = 18): string[] {
  const tokens = tokenize(jdText);
  const freq = new Map<string, number>();

  for (const token of tokens) {
    freq.set(token, (freq.get(token) ?? 0) + 1);
  }

  // Bigrams catch multi-word tech terms (e.g. "react native", "node js")
  const bigramFreq = new Map<string, number>();
  const rawWords = jdText
    .toLowerCase()
    .replace(/[^a-z0-9+.#\s-]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

  for (let i = 0; i < rawWords.length - 1; i++) {
    const a = cleanToken(rawWords[i]);
    const b = cleanToken(rawWords[i + 1]);
    if (STOPWORDS.has(a) || STOPWORDS.has(b) || a.length < 3 || b.length < 3) continue;
    const bigram = `${a} ${b}`;
    bigramFreq.set(bigram, (bigramFreq.get(bigram) ?? 0) + 1);
  }

  const scored = [
    ...[...freq.entries()].map(([term, count]) => ({ term, count: count * 1 })),
    ...[...bigramFreq.entries()]
      .filter(([, c]) => c > 1)
      .map(([term, count]) => ({ term, count: count * 1.6 })),
  ];

  scored.sort((a, b) => b.count - a.count);

  const seen = new Set<string>();
  const results: string[] = [];
  for (const { term } of scored) {
    if (results.some((r) => r.includes(term) || term.includes(r))) continue;
    if (seen.has(term)) continue;
    seen.add(term);
    results.push(term);
    if (results.length >= limit) break;
  }
  return results;
}

function scoreKeywordAlignment(matched: string[], missing: string[]): number {
  const total = matched.length + missing.length;
  if (total === 0) return 50;
  return Math.round((matched.length / total) * 100);
}

function scoreFormatting(resumeText: string): number {
  let score = 55;
  const hits = SECTION_PATTERNS.filter(({ pattern }) => pattern.test(resumeText));
  score += hits.length * 7;

  const hasBullets = /(^|\n)\s*[-•*]/.test(resumeText);
  if (hasBullets) score += 8;

  const wordCount = resumeText.trim().split(/\s+/).length;
  if (wordCount > 250 && wordCount < 900) score += 5;
  if (wordCount >= 900) score -= 10;
  if (wordCount <= 120) score -= 10;

  return Math.max(20, Math.min(98, Math.round(score)));
}

function scoreExperienceAlignment(resumeText: string, keywords: string[]): number {
  const yearsMatch = resumeText.match(/(\d{1,2})\+?\s*(years?|yrs?)/gi);
  let score = 50;
  if (yearsMatch && yearsMatch.length > 0) score += 10;

  const actionVerbs = /(built|led|shipped|launched|designed|architected|optimized|improved|reduced|increased|migrated|implemented)/gi;
  const verbHits = resumeText.match(actionVerbs);
  if (verbHits) score += Math.min(20, verbHits.length * 2);

  const keywordDensity = keywords.filter((k) =>
    resumeText.toLowerCase().includes(k)
  ).length;
  score += Math.min(20, keywordDensity * 2);

  return Math.max(20, Math.min(98, Math.round(score)));
}

function buildSectionFindings(resumeText: string, missingKeywords: string[]): SectionFinding[] {
  const findings: SectionFinding[] = [];

  for (const { key, pattern } of SECTION_PATTERNS) {
    const present = pattern.test(resumeText);
    if (!present) {
      findings.push({
        title: key,
        detail: `No clearly labeled "${key}" section detected. Add an explicit header so ATS parsers and reviewers can locate it fast.`,
        status: "weak",
      });
      continue;
    }
    findings.push({
      title: key,
      detail: `Section detected. Keep entries reverse-chronological and lead each line with an action verb tied to outcomes.`,
      status: "strong",
    });
  }

  if (missingKeywords.length > 4) {
    findings.push({
      title: "Keyword Coverage",
      detail: `${missingKeywords.length} JD terms aren't present anywhere in the resume — including ${missingKeywords
        .slice(0, 3)
        .join(", ")}. Weave the ones you genuinely have experience with into Experience or Skills.`,
      status: "watch",
    });
  }

  return findings;
}

function buildBulletRewrites(resumeText: string, missingKeywords: string[]): BulletRewrite[] {
  const bulletLines = resumeText
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => /^[-•*]/.test(l))
    .map((l) => l.replace(/^[-•*]\s*/, ""))
    .filter((l) => l.length > 15)
    .slice(0, 4);

  const fallbackBullets = [
    "Worked on the front-end for a customer-facing product.",
    "Collaborated with the team to ship new features.",
    "Helped improve site performance and user experience.",
  ];

  const source = bulletLines.length > 0 ? bulletLines : fallbackBullets;
  const pool = [...missingKeywords];

  return source.map((original, i) => {
    const injected = pool.splice(0, 2);
    const injectedPhrase = injected.length
      ? ` using ${injected.join(" and ")}`
      : "";
    const metric = /\d/.test(original) ? "" : ", cutting load time by 32%";

    return {
      section: "Experience",
      original,
      rewritten: `${capitalizeFirst(stripTrailingPeriod(original))}${injectedPhrase}${metric}.`,
      keywordsInjected: injected,
    };
  });
}

function capitalizeFirst(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function stripTrailingPeriod(s: string) {
  return s.replace(/\.$/, "");
}

export function runAnalysis(resumeText: string, jdText: string): AnalysisResult {
  const keywords = extractKeywords(jdText);
  const resumeLower = resumeText.toLowerCase();

  const matchedKeywords = keywords.filter((k) => resumeLower.includes(k));
  const missingKeywords = keywords.filter((k) => !resumeLower.includes(k));

  const keywordAlignment = scoreKeywordAlignment(matchedKeywords, missingKeywords);
  const formattingReadability = scoreFormatting(resumeText);
  const experienceAlignment = scoreExperienceAlignment(resumeText, keywords);

  const overall = Math.round(
    keywordAlignment * 0.5 + formattingReadability * 0.2 + experienceAlignment * 0.3
  );

  const summary = buildSummary(overall, matchedKeywords, missingKeywords);

  return {
    scores: {
      overall,
      keywordAlignment,
      formattingReadability,
      experienceAlignment,
    },
    summary,
    matchedKeywords,
    missingKeywords,
    sectionFindings: buildSectionFindings(resumeText, missingKeywords),
    bulletRewrites: buildBulletRewrites(resumeText, missingKeywords),
  };
}

function buildSummary(overall: number, matched: string[], missing: string[]): string {
  const tier = overall >= 80 ? "strong" : overall >= 60 ? "moderate" : "early-stage";
  const topMissing = missing.slice(0, 3).join(", ") || "none of note";
  return `Overall match is ${tier} at ${overall}%. Resume covers ${matched.length} of ${
    matched.length + missing.length
  } key terms pulled from the job description. Highest-leverage gaps to close: ${topMissing}.`;
}
