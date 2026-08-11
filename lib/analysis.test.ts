import { runAnalysis } from "./analysis";

const SAMPLE_RESUME = `
SUMMARY
Front-end developer with 4 years building React interfaces.

EXPERIENCE
- Built responsive dashboards with React and Tailwind CSS
- Improved page load performance across the product

EDUCATION
B.S. Computer Science

SKILLS
JavaScript, React, CSS, Git
`;

const SAMPLE_JD = `
We are looking for a Front-End Developer with strong React.js,
TypeScript, Node.js, and GraphQL experience. Familiarity with
Tailwind CSS, Jest, and CI/CD pipelines is a plus.
`;

describe("runAnalysis", () => {
  it("returns a score between 0 and 100 for every score field", () => {
    const result = runAnalysis(SAMPLE_RESUME, SAMPLE_JD);

    expect(result.scores.overall).toBeGreaterThanOrEqual(0);
    expect(result.scores.overall).toBeLessThanOrEqual(100);
    expect(result.scores.keywordAlignment).toBeGreaterThanOrEqual(0);
    expect(result.scores.keywordAlignment).toBeLessThanOrEqual(100);
    expect(result.scores.formattingReadability).toBeGreaterThanOrEqual(0);
    expect(result.scores.formattingReadability).toBeLessThanOrEqual(100);
    expect(result.scores.experienceAlignment).toBeGreaterThanOrEqual(0);
    expect(result.scores.experienceAlignment).toBeLessThanOrEqual(100);
  });

  it("identifies keywords present in the resume as matched, not missing", () => {
    const result = runAnalysis(SAMPLE_RESUME, SAMPLE_JD);

    expect(result.matchedKeywords).toContain("tailwind");
    expect(result.matchedKeywords).toContain("css");
  });

  it("flags JD keywords absent from the resume as missing", () => {
    const result = runAnalysis(SAMPLE_RESUME, SAMPLE_JD);

    expect(result.missingKeywords).toContain("graphql");
    expect(result.missingKeywords).toContain("typescript");
  });

  it("does not produce keyword tokens with stray trailing punctuation", () => {
    const result = runAnalysis(SAMPLE_RESUME, SAMPLE_JD);
    const allKeywords = [...result.matchedKeywords, ...result.missingKeywords];

    for (const keyword of allKeywords) {
      expect(keyword.endsWith(".")).toBe(false);
      expect(keyword.startsWith(".")).toBe(false);
    }
  });

  it("marks a detected resume section as a 'strong' finding", () => {
    const result = runAnalysis(SAMPLE_RESUME, SAMPLE_JD);
    const experienceFinding = result.sectionFindings.find(
      (f) => f.title === "Experience"
    );

    expect(experienceFinding).toBeDefined();
    expect(experienceFinding?.status).toBe("strong");
  });

  it("marks a missing resume section as a 'weak' finding", () => {
    const resumeWithoutProjects = SAMPLE_RESUME; // has no "Projects" header
    const result = runAnalysis(resumeWithoutProjects, SAMPLE_JD);
    const projectsFinding = result.sectionFindings.find(
      (f) => f.title === "Projects"
    );

    expect(projectsFinding).toBeDefined();
    expect(projectsFinding?.status).toBe("weak");
  });

  it("generates at least one bullet rewrite when the resume has bullet lines", () => {
    const result = runAnalysis(SAMPLE_RESUME, SAMPLE_JD);
    expect(result.bulletRewrites.length).toBeGreaterThan(0);
    expect(result.bulletRewrites[0].original.length).toBeGreaterThan(0);
    expect(result.bulletRewrites[0].rewritten.length).toBeGreaterThan(0);
  });

  it("produces a non-empty, human-readable summary", () => {
    const result = runAnalysis(SAMPLE_RESUME, SAMPLE_JD);
    expect(result.summary.length).toBeGreaterThan(20);
    expect(result.summary).toContain(`${result.scores.overall}%`);
  });

  it("returns full keyword coverage when the resume already contains every JD term", () => {
    const jd = "We need someone skilled in react and css.";
    const resume = "I have deep experience with react and css every day.";
    const result = runAnalysis(resume, jd);

    expect(result.missingKeywords.length).toBe(0);
  });
});
