import { z } from "zod";

export const resumeSchema = z
  .string({ required_error: "Paste your resume text." })
  .trim()
  .min(120, "Resume looks too short — paste the full text, not just a summary.")
  .max(20000, "Resume text exceeds 20,000 characters. Trim before submitting.");

export const jobDescriptionSchema = z
  .string({ required_error: "Paste the job description text." })
  .trim()
  .min(80, "Job description looks too short to extract meaningful keywords.")
  .max(20000, "Job description text exceeds 20,000 characters. Trim before submitting.");

export const analyzeRequestSchema = z.object({
  resume: resumeSchema,
  jobDescription: jobDescriptionSchema,
});

export type AnalyzeRequest = z.infer<typeof analyzeRequestSchema>;

// Client-side form schema mirrors the API schema so validation errors
// surface inline before a network round-trip is made.
export const analyzeFormSchema = analyzeRequestSchema;
export type AnalyzeFormValues = z.infer<typeof analyzeFormSchema>;
