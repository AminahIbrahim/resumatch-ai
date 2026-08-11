"use client";

import { useState } from "react";
import { ResumeJDForm } from "@/components/ResumeJDForm";
import { ScoreGauge } from "@/components/ScoreGauge";
import { KeywordChips } from "@/components/KeywordChips";
import { SectionAnalysis } from "@/components/SectionAnalysis";
import { BulletRewrites } from "@/components/BulletRewrites";
import type { AnalysisResult } from "@/lib/types";

export default function Home() {
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [hasRun, setHasRun] = useState(false);

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:py-16">
      <a
        href="#resume-form"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-marker-yellow focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-ink-950"
      >
        Skip to form
      </a>
      <header className="mb-10 flex items-start justify-between gap-4">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-marker-yellow" aria-hidden="true" />
            <span className="field-label">Resume × Job Description</span>
          </div>
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            ResuMatch AI
          </h1>
          <p className="mt-2 max-w-xl text-sm text-paper-500">
            Score a resume against a job description, see exactly which keywords
            are missing, and get bullet points rewritten to close the gap.
          </p>
        </div>
      </header>

      <div id="resume-form">
        <ResumeJDForm
          onStart={() => setHasRun(true)}
          onResult={(r) => setResult(r)}
        />
      </div>

      <div aria-live="polite" aria-atomic="true">
        {result && (
          <div className="mt-10 space-y-8 animate-rise-in">
          <section className="card p-5 sm:p-6">
            <div className="mb-6 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex-1">
                <h2 className="field-label mb-2">Summary</h2>
                <p className="text-sm leading-relaxed text-paper-300">
                  {result.summary}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-8 border-t border-ink-700 pt-6 sm:justify-start">
              <ScoreGauge
                label="Overall match"
                value={result.scores.overall}
                accent="mint"
                emphasis
                size={148}
              />
              <ScoreGauge
                label="Keyword alignment"
                value={result.scores.keywordAlignment}
                accent="yellow"
              />
              <ScoreGauge
                label="Formatting & readability"
                value={result.scores.formattingReadability}
                accent="mint"
              />
              <ScoreGauge
                label="Experience alignment"
                value={result.scores.experienceAlignment}
                accent="coral"
              />
            </div>
          </section>

          <section className="card p-5 sm:p-6">
            <h2 className="field-label mb-5">Keyword gap analysis</h2>
            <KeywordChips
              matched={result.matchedKeywords}
              missing={result.missingKeywords}
            />
          </section>

          <section className="card p-5 sm:p-6">
            <h2 className="field-label mb-5">Section-by-section findings</h2>
            <SectionAnalysis findings={result.sectionFindings} />
          </section>

          <section className="card p-5 sm:p-6">
            <h2 className="field-label mb-5">Targeted bullet rewrites</h2>
            <BulletRewrites items={result.bulletRewrites} />
          </section>
          </div>
        )}

        {!result && hasRun && (
          <p className="mt-8 text-center text-sm text-paper-500">
            Waiting on results…
          </p>
        )}
      </div>
    </main>
  );
}
