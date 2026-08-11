# ResuMatch AI

Resume × job-description match scoring, keyword gap analysis, and targeted
bullet rewrites — built with Next.js 14 (App Router), TypeScript, Tailwind
CSS, and Zod.

**Live URL:** _add your deployed URL here after Vercel deploy_
**Repository:** _add your GitHub URL here_

---

## Project Brief

ResuMatch AI helps job seekers see, in seconds, how well their resume
matches a specific job posting — which keywords the ATS and the recruiter
are likely to look for, which ones are missing, and how to rewrite weak
bullet points to close that gap. It's for anyone applying to multiple
roles who wants a fast, honest read on fit before they hit submit. I built
it because tailoring a resume per application is tedious and easy to get
wrong, and a lightweight, private, in-browser tool solves that better than
sending a resume to a third-party service.

## Stack

- **Next.js 14** — App Router, route handlers for the API
- **TypeScript** — strict mode, zero `any`
- **Tailwind CSS** — custom design tokens in `tailwind.config.ts`
- **Zod** — shared validation schema used on both the client form and the API route
- **Jest + React Testing Library** — unit tests for logic and components

## Run it locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Run the tests

```bash
npm test              # run once
npm run test:coverage # run with a coverage report
```

31 tests across 7 suites, ~93% statement coverage on `lib/` and
`components/`. Coverage report prints to the terminal after
`npm run test:coverage`; take a screenshot of that output as testing
evidence for the capstone submission.

## Architecture overview

```
app/
  layout.tsx            Root layout, fonts, metadata
  globals.css            Tailwind layers + theme tokens
  page.tsx                Main single-page UI (client component, holds state)
  api/analyze/route.ts    POST endpoint: validates input, runs analysis
components/
  ResumeJDForm.tsx        Resume + JD textareas, client validation, submit
  ScoreGauge.tsx          Animated radial score indicator (accessible)
  KeywordChips.tsx        Matched / missing keyword pills
  SectionAnalysis.tsx     Section-by-section findings list
  BulletRewrites.tsx      Before/after bullet comparison cards
lib/
  types.ts                Shared AnalysisResult contract
  schemas.ts               Zod schemas (shared client/server)
  analysis.ts              Heuristic scoring + keyword extraction engine
  *.test.ts / *.test.tsx   Unit tests colocated with the code they cover
```

**Data flow:** `ResumeJDForm` validates input client-side with the same
Zod schema (`lib/schemas.ts`) used server-side, then POSTs to
`/api/analyze`. The route handler re-validates the payload (never trust
the client) and calls `runAnalysis()` in `lib/analysis.ts`, which returns
a single `AnalysisResult` object. `app/page.tsx` renders that result:
radial score gauges, matched/missing keyword chips, section findings, and
before/after bullet cards. Nothing leaves the server the input arrived
on — there's no external API call, no database, no logging of resume
content.

## AI integration explained

The "AI" in this build is a **deterministic, dependency-free heuristic
engine**, not an LLM call — by design, so the app runs and is fully
testable with zero API keys or network dependency.

`lib/analysis.ts` does the following:

1. **Keyword extraction from the JD** — tokenizes the text, filters a
   ~90-word stoplist of generic filler ("senior", "requirements",
   "knowledge", etc.), and also extracts weighted bigrams (two-word terms
   like `node.js`, `react native`) so multi-word tech terms aren't split
   apart. Overlapping single/bigram terms are deduplicated in favor of
   the more specific one.
2. **Matching against the resume** — a case-insensitive substring check
   per keyword.
3. **Four scores** — keyword alignment (matched ÷ total), formatting
   (section-header detection + bullet usage + word count sanity), and
   experience alignment (years-of-experience regex + action-verb density
   + keyword density), rolled into a weighted overall score.
4. **Section findings** — regex-based detection of Summary, Experience,
   Education, Skills, and Projects headers, each tagged strong/watch/weak.
5. **Bullet rewrites** — takes existing bullet lines (or generic
   fallbacks if none are found), injects up to two missing keywords, and
   appends a placeholder metric if the line doesn't already contain a
   number.

**Wiring in a real LLM instead:** open `app/api/analyze/route.ts` and
replace the `runAnalysis(resume, jobDescription)` call with a request to
Claude, GPT, or any model, prompting it to return JSON matching the
`AnalysisResult` type in `lib/types.ts`. Every downstream component reads
only that shape, so nothing else in the app needs to change. A free
Claude API key is available at
[console.anthropic.com](https://console.anthropic.com).

## Known limitations & future improvements

- **Keyword extraction is frequency-based, not semantic.** It won't
  recognize that "led a team" and "managed engineers" mean the same
  thing. A real LLM call would close this gap — see above for how to
  wire one in.
- **Bullet rewrites are templated**, not generated prose — they inject
  keywords and a placeholder metric rather than genuinely restructuring
  the sentence. Good enough to demonstrate the UI/data flow; an LLM call
  would produce meaningfully better rewrites.
- **No persistence.** Every analysis is stateless and in-memory; nothing
  is saved between sessions. Adding history would mean a database and
  raises the question of resume-data retention, which the current
  no-storage design deliberately avoids.
- **English-only stoplist.** Non-English resumes/JDs would need a
  separate stopword list or a language-aware tokenizer.

## Accessibility

- Score gauges expose an accessible name (`role="img"` + `aria-label`)
  instead of relying on the visual SVG alone.
- Form errors are wired via `aria-invalid` / `aria-describedby` and
  announced with `role="alert"`.
- The results section is an `aria-live="polite"` region so screen-reader
  users are notified when analysis completes.
- A "Skip to form" link is the first focusable element on the page.
- Interactive elements use visible focus rings (`focus:ring-1`), not just
  a browser default outline.

Run an automated audit (axe DevTools or WAVE, both free browser
extensions) against the deployed URL and attach the pass/fail screenshot
per the capstone's accessibility requirement — automated tools catch
contrast and ARIA issues but not everything, so also tab through the form
manually to confirm focus order makes sense.

## Deployment

See `DEPLOYMENT_CHECKLIST.md` for the filled-out deployment checklist,
including rollback plan and error-handling notes.

Quick deploy to Vercel:

```bash
npm install -g vercel
vercel login
vercel
```

Or push to GitHub and import the repo at [vercel.com/new](https://vercel.com/new) —
Vercel auto-detects Next.js and needs no configuration.
