# Event Ticket Booking System

Full-stack Event Ticket Booking System — Incubyte Kata.

## Tech Stack
- Backend: Node.js, TypeScript, Express, PostgreSQL (`pg`)
- Frontend: React, Vite, Tailwind CSS
- Testing: Vitest, Supertest, React Testing Library
- CI: GitHub Actions
- CD: Vercel (frontend), Render (backend) — optional, with approval

## Setup

### Prerequisites
- Node.js 20+
- Docker & Docker Compose
- PostgreSQL 16 (via Docker)

### Backend
```bash
cd backend
cp .env.example .env
docker compose up -d postgres
npm ci
npm run migrate
npm run dev
```

### Frontend
```bash
cd frontend
cp .env.example .env
npm ci
npm run dev
```

### Tests
```bash
cd backend && npm test
cd frontend && npm test
```

## Architecture

Monorepo with `backend/` and `frontend/`.

Backend: `Routes → Controllers → Services → Repositories → DB` with manual constructor DI. Business rules (unique eventCode, seat counts, no past booking, cancellation guards) live in services. Booking uses `SELECT ... FOR UPDATE` transaction to prevent overselling.

See `backend/src/modules/` for domain slices: `auth`, `events`, `bookings`.

## Screenshots

_TBD — added after frontend slices._

## Test Report

_TBD — vitest coverage output._

## My AI Usage

### Tools Used
- OpenCode with `muse-spark-1.2-contributor` (primary)
- Backup: `agy`, `codex` if tokens exhausted

### How Used
- Brainstormed API contracts and DB schema
- Generated boilerplate for Express + TypeScript + Vitest
- Generated validation schemas (zod) and tests, then manually reviewed/edited

### Reflection
AI accelerated scaffolding and test generation, but business rules and concurrency required manual reasoning and verification. All AI-assisted commits include `Co-authored-by` trailer. Full session transcripts preserved in `prompts/`.

## Prompts

All AI sessions preserved verbatim in `prompts/` per assessment requirements.
