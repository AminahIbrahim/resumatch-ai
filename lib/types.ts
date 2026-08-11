export interface ScoreBreakdown {
  overall: number; // 0-100
  keywordAlignment: number; // 0-100
  formattingReadability: number; // 0-100
  experienceAlignment: number; // 0-100
}

export interface BulletRewrite {
  section: string;
  original: string;
  rewritten: string;
  keywordsInjected: string[];
}

export interface SectionFinding {
  title: string;
  detail: string;
  status: "strong" | "watch" | "weak";
}

export interface AnalysisResult {
  scores: ScoreBreakdown;
  summary: string;
  matchedKeywords: string[];
  missingKeywords: string[];
  sectionFindings: SectionFinding[];
  bulletRewrites: BulletRewrite[];
}
