**Live App:** `https://jobtrack-frontend-mviz.onrender.com/`  
**Version:** `v1.0` (`milestone-3`)

# JobTrack

JobTrack is a web-based job and internship application management platform that helps candidates organize, track, and analyze their career search across all employment sectors. It replaces fragmented spreadsheets with a clean, list-based application status board, interview tracking, and centralized notes.

## Tech Stack

- **Frontend:** React (Vite), Tailwind CSS, Lucide Icons, TanStack Table v8
- **Backend:** Node.js, Express.js (REST API)
- **Database:** PostgreSQL
- **Testing:** Jest/Supertest (backend), React Testing Library (frontend)
- **Tooling:** ESLint, Docker, GitHub Actions (CI/CD)

## Getting Started

### Prerequisites

- Node.js 22.x and npm
- PostgreSQL 18

### 1. Clone the repository

```bash
git clone https://github.com/gamerjack27/jobtrack.git
cd jobtrack
```

### 2. Backend setup

```bash
cd backend
npm install
```

Create a `.env` file in `backend/` (use `.env.example` as a starting point) with:
PORT=5000
DATABASE_URL=postgresql://<user>:<password>@localhost:5432/<database>
ACCESS_TOKEN_SECRET=<a random string>
REFRESH_TOKEN_SECRET=<a random string>

Generate random values for the two secrets with:

```bash
openssl rand -hex 32
```

Create the database:

```bash
sudo -u postgres psql -c "CREATE USER jobtrack WITH PASSWORD 'yourpassword' CREATEDB;"
sudo -u postgres psql -c "CREATE DATABASE jobtrack OWNER jobtrack;"
```

Make sure the password matches what you put in `DATABASE_URL`.

Run the migrations, generate the Prisma client, and seed the database:

```bash
npx prisma migrate deploy --config prisma7.config.ts
npx prisma generate
npx prisma db seed
```

Start the backend:

```bash
npm run dev
```

You should see `JobTrack API listening on port 5000`.

### Running Tests (Backend)
All commands are run from the `backend/` folder. The test database settings are already in `backend/.env.test`, so there's nothing to copy or fill in.

1. Start a Postgres test database on port 5433 (first time only):
    ```bash
    docker run -d --name jobtrack-test-db -e POSTGRES_USER=jobtrack -e POSTGRES_PASSWORD=jobtrack_dev -e POSTGRES_DB=jobtrack_test -p 5433:5432 postgres:16
    ```
    After restarting your computer, start it again with `docker start jobtrack-test-db`.

2. Install dependencies and generate the Prisma client:
    ```bash
    npm install
    npx prisma generate
    ```

3. Create the tables in the test database:
    ```bash
    DATABASE_URL="postgresql://jobtrack:jobtrack_dev@localhost:5433/jobtrack_test" npx prisma migrate deploy --config prisma7.config.ts
    ```

4. Run the tests and the coverage report:
    ```bash
    npm test
    npm run test:coverage
    ```

The tests refuse to run against any database whose URL doesn't contain "test", so they can't wipe your development database.

### 3. Frontend setup

In a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the printed local URL (usually `http://localhost:5173`) in a browser.

### 4. Demo account

There is a pre-seeded account with these details:
    Display Name: Demo Account
    Email: demo@example.com
    Password: password123
    Applications: 12 Total Applications (3 Bookmarked, 3 Applied, 2 Interviewing, 2 Offered, 2 Rejected)

To seed or reset the demo account on a live/external PostgreSQL database (such as `jobtrack-db` on Render) from `backend/`:
    DATABASE_URL="<external-database-url>" npx prisma db seed

## Verification Steps

Use this checklist to confirm everything works end to end.

1. Register a new account. You should be logged in immediately and land on an empty application table.
2. Try registering that same email again. You should see an error saying the email is already registered.
3. Log out, then log back in with the account you just created.
4. Try logging in with the wrong password. You should see an "invalid email or password" error.
5. Click **Add Application**, fill out the form, and save. The new entry should appear in the table.
6. Click that row to open it, change a field, and save. The change should be reflected in the table.
7. Change an entry's status using its dropdown, then refresh the page and confirm it stuck.
8. Click the trash icon on a row and confirm the delete. The row should disappear and stay gone after a refresh.
9. Use the search bar to filter by company name, and click a column header to sort.
10. Check the summary totals at the top of the page. Add an application or change a status, and the Applied / Interviewing / Offers counts should update.
11. Use the status filter dropdown to pick a status. Only applications with that status should show in the table.
12. Open an application, type something in the Notes field, and save. Reopen it and the note should still be there.
13. Refresh the page. You should still be logged in and see your applications.

## Team

- Jackson Lammons: Frontend, UI/UX & Security
- James Zittlow: Backend, Database, DevOps & External Integrations

## Architecture

![System Architecture Diagram](docs/architecture.jpeg)

## Backlog

Prioritized user stories for the MVP, in build order.

1. Explorer-style application list
2. Secure account authentication
3. CRUD for job applications
4. Status management
5. Search and filter
6. Application summary totals
7. Analytics dashboard (post-MVP)
8. Google Calendar integration (post-MVP)
9. Custom tags/categories (post-MVP)

## Known Limitations

- Render free-tier cold starts: Backend services on Render's free tier spin down after inactivity, so the initial request can take up to ~50–60 seconds.
- Shared database & free-tier limits: Staging and production share a single free-tier PostgreSQL instance (`jobtrack-db`), which is subject to provider limits/expiration and does not include automatic backups unless configured manually with `pg_dump`.
- Demo account: Because `demo@example.com` is documented for access, any sample edits made while testing can be reset by re-running the seed script.
- Dependencies: High-severity `npm audit` issues are blocked in CI, while minor advisories confined to dev dependencies are documented rather than force-broken.