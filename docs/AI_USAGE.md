# AI-Assisted Development Record

Course policy allowed AI tools for coding as long as the team made the design decisions and reviewed the code. This file records where we used AI, how we checked its output, and where it got things wrong.

## Tools used

| Team member | Tool(s) | Main uses |
|---|---|---|
| Jackson Lammons | Claude | PR reviews, deployment setup, debugging, security fix, lint setup, documentation drafts |
| James Zittlow | TODO (James) | TODO (James)|

## How we used it

- **We made the decisions; AI helped carry them out.** For example, on the create-application fix, we chose to reuse the existing update allowlist and keep the 403 check, and AI wrote the code to match.
- **Every AI-written change went through a normal PR,** with CI (lint, tests, audit, Docker build) and a review from the other team member before merging.
- **We ran everything locally first:** tests, lint, and builds before pushing, and checks on the live site after deploys.
- **No secrets were shared with AI tools.** Database URLs, deploy hooks, and JWT secrets stayed in Render and GitHub secrets.

## Log of AI-assisted work

| When | Who | Task | What AI did | How we verified it |
|---|---|---|---|---|
| Milestone 0 | Jackson & James | Repo setup | Helped draft the README, and backlog | We created JobTrack and the scope |
| Milestone 1 | Jackson | Frontend scaffold | Walked through setting up Vite, Tailwind, and TanStack Table; recommended `@tanstack/react-table` over the unmaintained `react-table` in the proposal | App ran locally; proposal updated to match |
| Milestone 1 | Jackson | Applications table, add/edit modal, login/register forms | Wrote components against mock data, then wired them to the real API | Tested in the browser against mock data and then James's API |
| Milestone 1 | Jackson | Debugging | Found a timezone bug in date display and a duplicate object key that merged two table columns | Fixed and re-checked in the browser |
| Milestone 2 | Jackson | Refresh-logout fix | Explained why state resets on refresh; wrote localStorage persistence and an `authFetch` wrapper that refreshes expired tokens and retries | Tested refresh and token expiry in the browser and Network tab; later testing caught a bug in `handleRegister` |
| Milestone 2 | Jackson | Lint and audit cleanup | Explained each lint error and fixed them; reviewed `npm audit` findings | Lint at 0 errors; dev-only advisories documented instead of force-fixed |
| Milestone 2 | Jackson | Frontend tests (Vitest + React Testing Library) | Wrote unit and integration tests | 31 tests passing, ~90% coverage; tests found real bugs (unlinked form labels, a label typo) |
| Milestone 2 | Jackson | Summary totals, status filter, notes field | Wrote the components and tests | We decided how "Applied" is counted; each feature went through its own reviewed PR |
| Milestone 2 | Jackson | Reviews of James's backend PRs (#11, #14) | Helped review test setup and security hardening | Ran the tests locally; review comments posted on GitHub |
| 2026-11-02 | Jackson | Review of PR #14 (rate limiting, security docs) | Checked that `skipSuccessfulRequests` still counts failed logins; suggested doc fixes | Confirmed failed logins return 401 in `auth.routes.js`; ran the backend tests (35 passing) |
| 2026-11-02 | Jackson | Local test setup | Diagnosed failing tests (missing Prisma client, test database not running) | All 35 backend tests passed after the fix; README test steps updated |
| 2026-11-27 | Jackson | Review of PRs #18–#21 (Docker, CI, Render) | Found that the frontend wasn't deployed and that CD was pinned to one old image | Fixes merged in PR #22; frontend live on Render |
| 2026-11-27 | Jackson | Render deployment | Wrote the static-site config with the `/api` rewrite, the `latest` image tag, and the deploy hook step | Site loaded on the public URL; registered, added an application, refreshed |
| 2026-11-27 | Jackson | Review of PR #23 (CD workflows) | Caught the missing `.yml` extension and the double deploy between CI and the CD workflows | James fixed both; staging deploy, production deploy, and uptime check all ran green |
| 2026-11-28 | Jackson | Review of PR #24 (seed script) | Checked that the seed only resets the demo user's data | Seeded the live database and logged in with the demo account |
| 2026-11-30 | Jackson | Mass assignment on create (PR #25) | Wrote the allowlist change and a regression test | 39/39 backend tests passing; CI green |
| 2026-11-30 | Jackson | Backend ESLint | Wrote the config and explained the 3 findings | Lint clean, tests passing, lint step added to CI |
| 2026-11-30 | Jackson | Risk register and maintenance plan | Drafted both from the project's real setup | Checked every claim against the repo and Render; edited before committing |
|  date  | James |  task  |  what AI did  |  how verified  |

## Where AI got it wrong

Being honest about this mattered, since AI output sounds confident even when it's wrong.

- **TanStack Table version (Milestone 1):** the install steps didn't pin a version, so npm installed the brand-new v9, which renamed the API the code was written for. The app broke with a missing-export error; we pinned to v8.
- **Status filter typo (Milestone 2):** an AI-written snippet used `OFFER` as the filter value instead of the real enum value `OFFERED`, so filtering by Offer showed nothing. Caught by testing every status by hand.
- **Milestone 1 report claims:** the draft described a "Component/Container Pattern" we didn't really use and claimed PR approvals, when we were committing straight to main at the time. Both were corrected before submitting.
- **A01 in the OWASP review (Milestone 2):** AI suggested restoring "Found: ownership checks were missing → Fixed." Checking the code at the `milestone-1` tag showed the ownership checks already existed, so that wording was wrong. We corrected the docs to say the checks were existing and verified by tests in M2.
- **Wrong variable name in a test:** the generated regression test used `tokenA`, but the test file calls it `tokenUserA`. The test failed and we fixed it.
- **Deployment ordering:** the first CI deploy step triggered production on every merge, which conflicted with James's manual-promotion workflow. Caught in review on PR #23 and removed.
- **Unused `next` in the error handler:** deleting it to satisfy lint would have broken Express error handling (it needs 4 parameters), so we renamed it to `_next` instead.
- TODO (James)

## What we learned

- AI was most useful for reviewing configs and finding problems we'd have missed (like the missing `.yml` extension), and for explaining errors.
- Its suggestions needed checking against the actual code. The A01 mistake only got caught by looking at the history.
- Running tests and CI on every change was what made using AI safe. Mistakes showed up as red checks instead of bugs on the live site.