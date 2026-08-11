import { resumeSchema, jobDescriptionSchema, analyzeRequestSchema } from "./schemas";

describe("resumeSchema", () => {
  it("rejects text shorter than 120 characters", () => {
    const result = resumeSchema.safeParse("too short");
    expect(result.success).toBe(false);
  });

  it("accepts text of sufficient length", () => {
    const result = resumeSchema.safeParse("a".repeat(150));
    expect(result.success).toBe(true);
  });

  it("rejects text over 20,000 characters", () => {
    const result = resumeSchema.safeParse("a".repeat(20001));
    expect(result.success).toBe(false);
  });

  it("trims whitespace before validating length", () => {
    const padded = `   ${"a".repeat(150)}   `;
    const result = resumeSchema.safeParse(padded);
    expect(result.success).toBe(true);
  });
});

describe("jobDescriptionSchema", () => {
  it("rejects text shorter than 80 characters", () => {
    const result = jobDescriptionSchema.safeParse("short jd");
    expect(result.success).toBe(false);
  });

  it("accepts a realistic job description", () => {
    const jd =
      "We are hiring a Front-End Developer with React, TypeScript, and Tailwind CSS experience for a growing product team.";
    const result = jobDescriptionSchema.safeParse(jd);
    expect(result.success).toBe(true);
  });
});

describe("analyzeRequestSchema", () => {
  it("fails when either field is missing", () => {
    const result = analyzeRequestSchema.safeParse({ resume: "a".repeat(150) });
    expect(result.success).toBe(false);
  });

  it("succeeds when both fields are valid", () => {
    const result = analyzeRequestSchema.safeParse({
      resume: "a".repeat(150),
      jobDescription: "b".repeat(100),
    });
    expect(result.success).toBe(true);
  });
});
