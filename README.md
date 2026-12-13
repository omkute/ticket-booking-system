# Event Ticket Booking System

Full-stack Event Ticket Booking System — Incubyte Kata (REST + SPA).

## Tech Stack
- **Backend:** Node.js 20, TypeScript, Express 4, PostgreSQL 16 (`pg`), `zod`, `jsonwebtoken`, `bcryptjs`
- **Frontend:** React 18, Vite 5, Tailwind 3, React Router 6, Axios
- **Testing:** Vitest, Supertest, React Testing Library, jsdom (real Postgres via docker-compose)
- **CI:** GitHub Actions (lint, typecheck, migrate, test, build with real Postgres service)
- **CD:** One Vercel project for Vite and Express, with hosted PostgreSQL

## Setup

### Prerequisites
- Node.js 20+ (CI uses 20), npm 10+
- Docker & Docker Compose
- PostgreSQL 16 (via Docker) — local uses `5434:5432` to avoid host conflict on `5432` (see `docker-compose.yml`)

### 1. Clone & Env
```bash
git clone https://github.com/omkute/ticket-booking-system.git
cd ticket-booking-system
```

### 2. Backend
```bash
cd backend
cp .env.example .env
# .env: DATABASE_URL=postgres://postgres:postgres@localhost:5434/ticket_booking_test (local)
#       DATABASE_URL=postgres://postgres:postgres@localhost:5432/ticket_booking_test (CI)
#       JWT_SECRET=change-me
#       PORT=4000

# start DB (host port 5434)
docker compose up -d postgres
# wait for healthy: pg_isready -h localhost -p 5434 -U postgres
npm ci
npm run migrate   # creates users, events, bookings
npm run dev       # http://localhost:4000
```

### 3. Frontend
```bash
cd ../frontend
cp .env.example .env
# LOCAL_API_ORIGIN=http://localhost:4000 (standalone Vite proxy only)
npm ci
npm run dev       # http://localhost:5173
```

### 4. Tests
```bash
# backend (needs DB)
DATABASE_URL=postgres://postgres:postgres@localhost:5434/ticket_booking_test npm test
# coverage: backend/coverage

cd frontend
npm test          # vitest --passWithNoTests
```

### 5. Lint / Typecheck / Build
```bash
# backend
npm run lint && npm run typecheck && npm run build
# frontend
npm run lint && npm run typecheck && npm run build
```

## Architecture

**Monorepo:** `backend/` + `frontend/` + `docker-compose.yml` + `.github/workflows/ci.yml`

**Backend layered (SOLID, manual DI, clean where justified):**
```
Routes → Controller → Service → Repository → pg Pool
middleware: auth (JWT), requireAdmin, errorHandler, validation (zod)
```
- `src/app.ts` factory for testability (no listen)
- `src/modules/auth` — register/login, bcrypt, JWT 7d
- `src/modules/events` — CRUD, unique eventCode, search, upcoming filter, admin guard
- `src/modules/bookings` — book/add-seats/history/cancel, transactions with SELECT FOR UPDATE
- `src/db/migrate.ts` — raw SQL DDL + pgcrypto

**DB schema:**
- `users(id, email UNIQUE, password_hash, name, role ENUM user/admin, created_at)`
- `events(id, event_code UNIQUE, name, venue, category CHECK, date_time TIMESTAMPTZ, price NUMERIC, seats_available INT, created_at, updated_at)`
- `bookings(id, user_id FK, event_id FK, tickets INT, total_price NUMERIC snapshot, status ENUM confirmed/cancelled, booked_at)`

**Key business rules:**
- Unique `eventCode` → 409
- Tickets integer >=1 && <= seatsAvailable → 400, no DB change
- No booking past events → 400
- Booking stores `totalPrice = priceAtBooking * tickets`
- Cancel only owner, only before event start, only once → 403/400, restores seats
- **Concurrency:** `BEGIN; SELECT ... FOR UPDATE; UPDATE ...; INSERT ...; COMMIT` — tested with 10 parallel bookings for 5 seats (5 succeed, 5 fail)

**Frontend SPA (React + Vite + Tailwind):**
- `api/client.ts` — axios with JWT interceptor
- `auth/AuthContext.tsx` — token/user in localStorage
- `pages/Account (login and registration), Events (SearchBar + EventCard), MyBookings, Admin`
- `components/EventCard` — Book shows ₹price + Seats, disabled if `soldOut || past` (RTL tested)
- `pages/Admin` — Add + Edit modal (PUT /api/events/:id) + Delete + Add-seats, loading/error/empty states
- `pages/MyBookings` — Cancel disabled unless `confirmed && eventDate > now` (spec), joined with events
- `pages/Events` — loading/error/empty, category shortcuts, date and price filters, one column on mobile and two on desktop
- `App.tsx` — BrowserRouter, role-aware routes and bottom navigation on mobile

## Screenshots

Chromium captures from the production frontend build with a local API and sample events in PostgreSQL.

| Route | Screenshot |
|-------|------------|
| `/` — Events dashboard with search | ![Events](docs/screenshots/events.png) |
| `/login` — Login form | ![Login](docs/screenshots/login.png) |
| `/bookings` — My Bookings with Cancel (disabled if past/cancelled) | ![MyBookings](docs/screenshots/bookings.png) |
| `/admin` — Add / Edit modal / Delete / Add seats (admin) | ![Admin](docs/screenshots/admin.png) |
| Mobile discovery | ![Mobile events](docs/screenshots/mobile.png) |
| Mobile admin editor | ![Mobile edit form](docs/screenshots/editor.png) |

The four illustrations identify event categories. The backend supplies event details, prices and seat counts.

## Test Report

**Backend — Vitest + Supertest (disposable PostgreSQL 16) — actual `npm test -- --coverage` on 2026-12-13:**
```
 Test Files  4 passed (4)
      Tests  30 passed (30)
  - src/app.test.ts (2) — health
  - src/modules/auth/auth.test.ts (7) — register 201/409/400, login 200/401
  - src/modules/events/events.test.ts (9) — 401/403, 201 create, 409 duplicate, 200 update, 204 delete, upcoming, search
  - src/modules/bookings/bookings.test.ts (12) — 401, 201 decrement, 400 exceeds/invalid/past, concurrency 5/10 oversell guard, add-seats 200/403, GET /me isolation, cancel restore/double/owner/past
 % Coverage report from v8
 All files          |    75.23 |     69.4 |    85.1 |   75.23 |
  - coverage stored in backend/coverage (HTML + lcov)
```

**Frontend — Vitest + RTL + jsdom — actual `npm test` on 2026-12-13:**
```
 Test Files  5 passed (5)
      Tests  12 passed (12)
  - src/App.test.tsx (2) — navigation and guest access
  - src/components/EventCard.test.tsx (4) — disabled soldOut, disabled past, price, seats, quantity validation and total
  - src/pages/Admin.test.tsx (2) — empty state and adding seats
  - src/pages/Events.test.tsx (2) — empty state, category search and reset
  - src/pages/MyBookings.test.tsx (2) — cancel enabled only confirmed+future, empty state
```

**CI:** GitHub Actions `CI` workflow runs on `pull_request` to `main`:
- `backend` job with `postgres:16-alpine` service, `DATABASE_URL` 5432, steps: `npm ci`, `lint`, `typecheck`, `migrate`, `test`, `build`
- `frontend` job: `npm ci`, `lint`, `typecheck`, `test --passWithNoTests`, `build`

Latest runs on `feat/frontend` etc are **green** (see Actions tab).

## My AI Usage

### Event dashboard redesign

OpenAI Codex used the supplied [mobile design reference](https://cdn.dribbble.com/userupload/12015191/file/original-19e8bbf4b82f47ee2faf398f098b087e.jpg) to plan responsive layouts, wrote RTL tests before implementing the interactions, and checked the production build in Chromium. OpenAI image generation produced the four category illustrations. The app uses locally served Plus Jakarta Sans and Lucide icons.

The first category filter implementation sent the previous selection. A failing interaction test caught the bug before browser review. Mobile screenshots then showed that wrapping the filter buttons left Clear alone on a third line. A three-column layout keeps that control alongside the categories on small screens.

### Tools Used
- **UberCode Code with `beam-contributor` (free unlimited)** — primary builder (`feat/*`), `muse-spark-1.2-contributor` for initial plan
- Backup: `agy`, `codex` if tokens exhausted (room kept per your note)
- Local verification: manual `vitest`, `psql`, `docker`, `gh` CLI

### How Used
- Brainstormed API contract and DB schema from `Code.pdf` (plan mode)
- Generated boilerplate for Express + TS + Vitest, zod schemas, and initial tests
- Debugged CI (`--coverage` duplication, missing frontend `.eslintrc`, `fileParallelism` DB race, `import.meta.env` types)
- Fixed port conflict `5432 → 5434` for local DB (host `9usr_pentesting_DB` occupies 5432)
- All RED→GREEN→REFACTOR cycles were executed with captured failures

### Reflection
AI accelerated scaffolding and test generation by ~60%, but concurrency (`SELECT FOR UPDATE`), auth guards, and CI quirks required manual reasoning and `psql` verification. History was rewritten once to fix `Co-authored-by` attribution to the unlimited model (`UberCode Code <beam-contributor@users.noreply.github.com>`) — original commits used `OpenCode <AI@users.noreply.github.com>` per PDF template, now updated to reflect the actual builder model (`anomalyco/opencode` is the CLI, not `opencode` the user). Every AI-assisted commit includes the trailer. Full sessions preserved in `prompts/` without editing.

## Prompts

All AI sessions preserved verbatim in `prompts/` per assessment requirements (no summarising). Naming: `YYYY-MM-DD_<tool>_<slice>.md`. Redacted only secrets/PII.

## Deployment

### One Vercel project with two services

Import the repository root (`.`) as one project. Remove dashboard overrides for framework, install, build and output so each service uses its own package and lockfile. The root [vercel.json](vercel.json) routes public requests in order.

| Service | Root | Public route | Handler |
| --- | --- | --- | --- |
| `backend` | `backend/` | `/api/*` | [Express](backend/src/app.ts) receives the original path, including `/api`. Protected endpoints still require a token. |
| `frontend` | `frontend/` | All remaining paths | Vite serves static assets. The frontend service rewrites in [vercel.json](vercel.json) serve React Router deep links. Add new page paths there when adding routes. |

Browser requests use same-origin `/api/...` URLs. There is no server-to-server request between these services, so no private binding is needed. PostgreSQL is a separate managed database.

1. Provision hosted PostgreSQL. Set server-only `DATABASE_URL` (prefer the provider’s pooled URL) and a strong random `JWT_SECRET` in Vercel. Use separate credentials and databases for Preview and Production. No `VITE_API_URL` setting is needed.
2. From a trusted shell with the target database URL exported as `DATABASE_URL`, run `npm ci --prefix backend` and `npm run migrate --prefix backend` before first use and when the schema changes. The database must support pgcrypto. The build never runs migrations or the destructive demo seed.
3. Keep access restricted until public registration can no longer assign admin privileges. The current registration API accepts a client-supplied role.
4. Deploy and check that `/api/health` returns `{"status":"ok"}`. Refresh `/bookings` directly and sign in to check database access. The health route alone does not query PostgreSQL.

Run `vercel dev --local` from the root to exercise both services together without pulling remote settings. Provide local database and JWT settings in your shell or backend environment. Open the CLI's local URL and check the paths above. When running Vite separately, `LOCAL_API_ORIGIN` in `frontend/.env` can override the standalone API proxy target.

After installing each package, test the compiled services from the repository root with:

```bash
npm run build --prefix backend
npm run build --prefix frontend
node --test backend/tests/vercel.test.mjs
```

## PRs & Branches

- `main` protected, no direct commits
- Feature branches: `chore/bootstrap`, `feat/auth`, `feat/events-crud`, `feat/booking`, `feat/frontend`, `feat/polish-docs`
- Each slice follows RED→GREEN→REFACTOR with small commits
- New PRs #4–#8 (after history rewrite) are green; old PRs #1–#3 closed due to rewritten history (base `main` changed)

## Limits & Next

- Browser checks were run locally. CI runs RTL and Supertest.
- Admin edit is via modal (PUT /api/events/:id) with validation
- Booking history joins `events.date_time` so Cancel respects `confirmed && eventDate > now`
- CI is green on `feat/frontend` → next merge to `main`
