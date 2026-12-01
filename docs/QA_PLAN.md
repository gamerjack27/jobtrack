# Quality Assurance & Testing Plan

## 1. Overview & Strategy
This Quality Assurance Plan outlines the automated, containerized, live-environment, and manual testing strategies used by the development team (James Zittlow and Jackson Lammons) to verify the stability, data isolation, security, and release readiness of JobTrack for Milestone 3 (`v1.0`).

Our strategy builds on Milestone 2 across five layers:
- **Backend Unit & Integration Testing:** Validates service logic, JWT token handling, validation helpers, error middleware, security controls, and REST API endpoints via Jest and Supertest.
- **Frontend Unit & Integration Testing:** Validates React components, table interactions, filters, summary metrics, and auth/session flows via Vitest and React Testing Library.
- **Static Analysis, Auditing & CI/CD Gates:** Enforces automated linting (ESLint), test suites, dependency audits, and Docker builds on pull requests and pushes to `main` via GitHub Actions, alongside staging/production deployments and uptime checks on Render.
- **Database Seeding & Migration Verification:** Validates schema migrations (`prisma7.config.ts`) and idempotent database seeding (`prisma/seed.js`) for both local development and live environments.
- **Load/Stress & Manual Verification:** Uses a k6 stress test (`health-stress.k6.js`) and manual end-to-end checklists on local and live Render environments before cutting release tags (`milestone-3` and `v1.0`).

## 2. Test Environment, Seeding & Database Strategy
To prevent test pollution and non-deterministic behavior, automated backend tests run against a dedicated PostgreSQL test database with state reset between tests using `fixtures.js`.

- **Database URL (Test):** Dedicated test connection string.
- **Execution Strategy:** Backend tests run serially (`--runInBand`) to avoid concurrent transaction lock conflicts, while frontend tests run via Vitest and lint/build checks run in CI and locally.
- **Fixture Utility (`tests/test-utils/fixtures.js`):**
  - `resetDatabase()`: Clears `Application` and `User` tables prior to test runs.
  - `createTestUser()`: Creates test users with low-cost `bcrypt` hashes (cost = 4) for fast test execution.
  - `createTestApplication()`: Creates sample job applications tied to specific user IDs.
  - `tokenFor()`: Generates valid JWT access tokens for authenticated Supertest requests.
- **Seed Script & Demo Dataset (`backend/prisma/seed.js` & `prisma7.config.ts`):**
  - Uses `@prisma/adapter-pg` for Prisma 7 compatibility and `bcrypt.hash(password, 10)` matching `AuthService.register`.
  - Upserts the fixed demo account (email `demo@example.com`, password `password123`, display name `Demo Account`) and deterministically resets/inserts 12 sample applications across all `ApplicationStatus` values (`3 WISHLIST`, `3 APPLIED`, `2 INTERVIEWING`, `2 OFFERED`, `2 REJECTED`).
  - Invoked locally via `npx prisma db seed` (configured under `migrations.seed` in `prisma7.config.ts`) or against a target live database via `DATABASE_URL="<external-db-url>" node prisma/seed.js`.

## 3. Automated Test Coverage, Linting & CI/CD Checks
### Coverage Targets & Progression
- **Proposal Target:** 70%+ statement coverage.
- **Milestone 2 Baseline:** >94% backend statement coverage (35 backend tests) and ~90% frontend statement coverage (31 frontend tests).
- **Milestone 3 (`v1.0`) Status:**

| Layer / Module | Target | Milestone 2 Result | Milestone 3 Result | Status |
|---|---|---|---|---|
| Backend (Jest + Supertest) | >70% (85%+ goal) | >94% stmts (35 tests) | 95% stmts (39 tests) | Pass |
| Frontend (Vitest + React Testing Library) | >70% (85%+ goal) | ~90% stmts (31 tests) | ~90% stmts (31 tests) | Pass |

### CI/CD, Linting & Stress Verification
- **Pull Request & Branch Protection Gates:** GitHub Actions runs lint, test, audit, and build checks on PRs and pushes; branch protection on `main` blocks merges when required checks fail.
- **CD & Uptime Monitoring:** Container builds/pushes and Render staging/production deployment workflows run cleanly, paired with scheduled uptime checks and manual promotion to production.
- **k6 Stress Test (`health-stress.k6.js`):** Run against staging (`https://jobtrack-staging-qdnl.onrender.com`), ramping up to 300 virtual users over 2 minutes against `/api/health`. Results: 11,378 requests (about 94/s), 0% failed, avg 118.81 ms, median 88.3 ms, p95 328.18 ms, max 732.62 ms. Staging was woken up before the run, so cold-start time isn't included.

## 4. Security & OWASP Hardening Verification
| Control | Implementation | Verification Method |
|---|---|---|
| Mass-Assignment Mitigation | Structural allowlist filtering (`toApplicationUpdateDTO` / create payload filtering) | Automated integration tests (`security.integration.test.js`) verify restricted/extra fields (such as `userId`) are rejected or ignored. |
| Multi-Tenant Authorization | Ownership checks verifying `application.userId === req.user.sub` (`403 Forbidden` on mismatch) | Automated integration tests assert User B cannot read, update, or delete User A's records. |
| Brute-Force Rate Limiting | `express-rate-limit` middleware (`authRateLimiter`) on `POST /api/auth/login` | Verified via automated tests and manual login attempts returning `429` after repeated failures. |
| Production Error Masking | Centralized `errorHandler` middleware stripping internal details/stack traces outside development | Unit/integration tests verify sanitized error responses in non-development environments. |
| Security Headers & CORS | `helmet` headers and configured CORS/auth handling in `app.js` | Verified via response header checks and end-to-end API/browser testing. |
| Dependency & Secret Hygiene | Automated `npm audit` in CI and secrets stored in Render / GitHub Actions secrets | CI audit output reviewed (dev-only advisories documented) and no credentials or external DB URLs committed to Git. |

## 5. Manual QA, Live Site & TA Verification Checklist
Run this checklist:

### Step A: Local & Container Setup
- Configure `.env` / `.env.test` from `.example` templates and start PostgreSQL / Docker services (`docker compose up` or local services).
- Run migrations (`npx prisma migrate deploy --config prisma7.config.ts`) and seed (`npx prisma db seed`) without errors.
- Confirm `demo@example.com` / `password123` logs in and displays the 12 seeded sample applications.

### Step B: Automated Suites & Linting
- Run backend tests and coverage (`npm test` / `npm run test:coverage`)—all suites pass with no unhandled rejections.
- Run frontend tests and coverage (`npm test` / `npm run coverage`)—all suites pass.
- Run linter and build/audit checks—0 lint errors and green CI workflow status.

### Step C: API & Live Render Deployment
- Verify `GET /api/health` returns HTTP `200` (`{ status: "ok" }`) locally and on staging/production (accounting for ~50s cold starts on Render free-tier spin-down).
- Verify registration (`POST /api/auth/register`), login (`POST /api/auth/login`), and CRUD (`POST`, `GET`, `PATCH`, `DELETE /api/applications`) on the live site.
- Confirm uptime checks succeed as expected.

## 6. Cross-Platform & Responsive Testing
Verified core workflows (register/login with `demo@example.com`, create/edit/delete application, status dropdown, search/sort, summary totals, status filter, notes, and refresh persistence) across browsers, viewports, and live/local builds.

| Browser / Device | OS | Result | Notes / Issues |
|---|---|---|---|
| Chrome | Windows 11 | Pass | Verified desktop layout and core workflows |
| Firefox | Ubuntu (VM) | Pass | Verified cross-browser rendering and workflows |
| Edge | Windows 11 | Pass | Verified desktop layout and core workflows |
| Safari / Mobile Viewport | iOS / Responsive | Pass | Verified mobile/responsive viewports; Note that the table is designed for laptop and desktop views and not mobile phones |

Last updated for Milestone 3 (`v1.0`): 11/30/2026.

**Known Limitations:** Render free-tier instances may experience cold-start delays on initial requests after inactivity, staging and production share a free-tier PostgreSQL database instance (subject to provider limits/expiration), and minor non-runtime `npm audit` advisories in dev dependencies are documented rather than force-broken.