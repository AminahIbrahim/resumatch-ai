"use client";

import { useState, type FormEvent } from "react";
import { analyzeFormSchema } from "@/lib/schemas";
import type { AnalysisResult } from "@/lib/types";

interface ResumeJDFormProps {
  onResult: (result: AnalysisResult) => void;
  onStart: () => void;
}

export function ResumeJDForm({ onResult, onStart }: ResumeJDFormProps) {
  const [resume, setResume] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [errors, setErrors] = useState<{ resume?: string; jobDescription?: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setServerError(null);

    const parsed = analyzeFormSchema.safeParse({ resume, jobDescription });
    if (!parsed.success) {
      const flat = parsed.error.flatten().fieldErrors;
      setErrors({
        resume: flat.resume?.[0],
        jobDescription: flat.jobDescription?.[0],
      });
      return;
    }
    setErrors({});
    setIsSubmitting(true);
    onStart();

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body?.error ?? "Analysis failed. Try again.");
      }

      const result: AnalysisResult = await res.json();
      onResult(result);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} aria-busy={isSubmitting} className="card relative overflow-hidden p-5 sm:p-6">
      {isSubmitting && (
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden" aria-hidden="true">
          <div className="h-24 w-full bg-gradient-to-b from-transparent via-marker-yellow/10 to-transparent animate-scan" />
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="resume" className="field-label mb-2 block">
            Resume text
          </label>
          <textarea
            id="resume"
            value={resume}
            onChange={(e) => setResume(e.target.value)}
            placeholder="Paste your resume, plain text..."
            rows={12}
            aria-invalid={Boolean(errors.resume)}
            aria-describedby={errors.resume ? "resume-error" : undefined}
            className="w-full resize-y rounded-xl border border-ink-600 bg-ink-900 p-3 text-sm text-paper-100 placeholder:text-paper-500 focus:border-marker-yellow/60 focus:outline-none focus:ring-1 focus:ring-marker-yellow/40"
          />
          {errors.resume && (
            <p id="resume-error" role="alert" className="mt-1.5 text-xs text-marker-coral">
              {errors.resume}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="jd" className="field-label mb-2 block">
            Job description
          </label>
          <textarea
            id="jd"
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste the target job description..."
            rows={12}
            aria-invalid={Boolean(errors.jobDescription)}
            aria-describedby={errors.jobDescription ? "jd-error" : undefined}
            className="w-full resize-y rounded-xl border border-ink-600 bg-ink-900 p-3 text-sm text-paper-100 placeholder:text-paper-500 focus:border-marker-yellow/60 focus:outline-none focus:ring-1 focus:ring-marker-yellow/40"
          />
          {errors.jobDescription && (
            <p id="jd-error" role="alert" className="mt-1.5 text-xs text-marker-coral">
              {errors.jobDescription}
            </p>
          )}
        </div>
      </div>

      {serverError && (
        <p role="alert" className="mt-4 text-sm text-marker-coral">{serverError}</p>
      )}

      <div className="mt-5 flex items-center justify-between">
        <p className="text-xs text-paper-500">
          Runs entirely against the local heuristic engine — no data leaves this app.
        </p>
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-marker-yellow px-5 py-2.5 text-sm font-semibold text-ink-950 transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Analyzing…" : "Analyze match"}
        </button>
      </div>
    </form>
  );
}
