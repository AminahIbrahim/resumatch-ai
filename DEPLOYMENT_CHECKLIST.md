# Deployment Checklist — ResuMatch AI

Fill this out for real after you deploy. Don't leave placeholders in your
final submission — every `[ ]` below should become `[x]` with a real note,
not just checked blindly.

## Pre-deploy

- [ ] `npm run build` completes locally with no errors
- [ ] `npm test` passes (31/31 expected)
- [ ] `npm run lint` passes with no warnings
- [ ] `.env` / secrets are **not** committed (check `.gitignore` includes `.env*.local`)
- [ ] `README.md` has real Live URL and Repository links filled in (not placeholders)

## Deploy

- [ ] Pushed to GitHub: `_______________________________`
- [ ] Deployed to: ☐ Vercel ☐ Netlify ☐ Other: `_______`
- [ ] Live URL: `_______________________________`
- [ ] Build succeeded on the platform (paste build log link or screenshot if it failed once and you fixed it)
- [ ] Visited the live URL in an incognito window and confirmed the form loads and submits correctly

## Failure modes — how does it fail safely?

Document what actually happens in each case (test it, don't guess):

- **Empty / too-short resume or JD submitted:** Client-side Zod validation
  blocks submission and shows an inline error message under the relevant
  field before any network request is made.
- **API returns a 422 (validation failure):** `ResumeJDForm` catches the
  non-OK response and displays the server's error message via
  `role="alert"`, so it's announced to screen readers too.
- **Network failure / API route throws:** Caught in the form's `try/catch`;
  a generic "Something went wrong" message is shown instead of a blank
  screen or unhandled promise rejection.
- **Malformed JSON in the request body:** The route handler catches the
  parse error and returns a 400 with a clear message rather than crashing.

## Rollback plan

_This can be as simple as "redeploy from `main`" — the point is that you
thought about it, not that it's elaborate._

- **If the latest deploy breaks something:** Vercel keeps every previous
  deployment. Go to the project dashboard → Deployments → find the last
  known-good deployment → "Promote to Production." No code change needed.
- **If a bad commit reached `main`:** `git revert <commit-hash>` and push;
  Vercel auto-redeploys on push to `main`.
- **Monitoring:** _Note what you actually set up — even "I check the
  Vercel dashboard's deployment status and function logs manually" is a
  valid, honest answer for a project at this stage. Don't claim monitoring
  you didn't set up._

## Post-deploy verification

- [ ] Ran Lighthouse on the live URL — score: `___/100`
- [ ] Ran axe DevTools or WAVE on the live URL — result: `_______`
- [ ] Tested the form on mobile viewport (browser dev tools device toolbar, or an actual phone)
- [ ] Tabbed through the entire form using only the keyboard — focus order made sense: ☐ yes ☐ no (note issues)

## Sign-off

- Deployed by: `_______________`
- Date: `_______________`
- Notes for whoever picks this up next: `_______________`
