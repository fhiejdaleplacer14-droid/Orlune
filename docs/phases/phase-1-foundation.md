# Phase 1 — Project Foundation: Report

- **Status:** Complete, awaiting approval
- **Date:** 2026-12-02
- **Location:** `C:\dev\orlune` (moved out of OneDrive for performance; see ADR-0001)

## Summary

A working local stack: Next.js frontend → Laravel API (`/api/v1`) → PostgreSQL, all in Docker Compose. The homepage shows a live status panel proving each link in the chain. Git is initialized with no commits.

## Versions (verified)

| Component | Version |
|---|---|
| Laravel | 13.45.0 |
| PHP | 8.5.13 (newest supported by Laravel 13: 8.3–8.5) |
| PostgreSQL | 17 (alpine) |
| Next.js / React | 16.4.6 / 19.3.0 |
| Tailwind CSS | 4.3.3 |
| Node (container) | 24 (alpine) |

## Files Created or Modified

**Root:** `docker-compose.yml`, `Makefile`, `.env.example`, `.gitignore`, `.editorconfig`, `README.md`

**Docker:** `docker/backend/Dockerfile` (PHP 8.5 + `pdo_pgsql`, `bcmath`, `pcntl`), `docker/frontend/Dockerfile`

**Backend (on top of the Laravel 13 skeleton):**
- `bootstrap/app.php`: registers `routes/api.php`
- `routes/api.php`, `routes/api/v1/public.php`: versioned routing
- `app/Http/Controllers/Api/V1/Public/HealthController.php`
- `config/cors.php`: frontend origin only, credentials enabled
- `.env.example`: PostgreSQL, `FRONTEND_URL`, Sanctum domains
- `tests/Feature/Public/HealthTest.php`

**Frontend (on top of create-next-app):**
- `src/app/layout.tsx`, `src/app/globals.css`: fonts and ORLUNE design tokens
- `src/app/page.tsx`: temporary foundation page with status panel
- `src/components/system/system-status.tsx`
- `src/lib/api/client.ts`, `src/lib/api/system.ts`: typed API client (SSR uses Docker network, browser uses public URL)
- `src/types/api.ts`, `src/config/site.ts`, `.env.example`
- Dependency added: `lucide-react`

**Docs:** `03-api-reference.md`, `04-design-system.md`, `decisions/ADR-0001-foundation-choices.md`, this report.

## Database Changes

Only Laravel's default migrations (`users`, `cache`, `jobs`). ORLUNE schema is Phase 2.

## API Endpoints

| Method | Path | Description |
|---|---|---|
| GET | `/api/v1/health` | API + database status. `200` ok / `503` degraded, no internals exposed |

## Tests Executed

| Check | Result |
|---|---|
| Backend: `php artisan test` (6 tests, 16 assertions) | ✅ Pass |
| Health ok / degraded without leaking error details | ✅ Pass |
| Unknown API route returns JSON 404 | ✅ Pass |
| CORS: frontend origin allowed with credentials; foreign origin never echoed | ✅ Pass |
| Frontend: `tsc --noEmit`, `eslint` | ✅ Pass |
| Live: `GET /api/v1/health` → 200, `database: ok` | ✅ Pass |
| Live: homepage SSR shows "Laravel API reachable · v1" and "PostgreSQL connected" | ✅ Pass |
| Migrations run on PostgreSQL | ✅ Pass |
| Data persists across `docker compose down` / `up` | ✅ Pass |
| No `.env` or secrets in Git's untracked set (only `.env.example` files) | ✅ Pass |

## Acceptance Criteria

- [x] All services start successfully
- [x] Frontend communicates with Laravel
- [x] Laravel connects to PostgreSQL
- [x] No secrets are committed to Git
- [x] Docker services can restart without data loss

## Known Limitations

- **Dev web server:** the backend uses PHP's built-in server (`php -S` with Laravel's router). `artisan serve` was dropped because it strips `DB_*` variables from its workers. Production needs a proper server (PHP-FPM + Nginx, or FrankenPHP), decided in Phase 7.
- **Tests use SQLite in memory** (Laravel default) for speed. From Phase 2, tests that depend on PostgreSQL features (full-text search, JSONB) need a PostgreSQL test database.
- **Sanctum is not installed yet.** CORS and session settings are prepared; installation happens in Phase 3 with admin auth.
- **Docker bind mounts on Windows are slow.** The first `npm install` in the container and the first backend request are slow; later runs are cached.
- **The homepage is a temporary status page.** Phase 4 replaces it.
- **Not yet set up:** GitHub remote, CI workflow and E2E test tooling. The `gh` CLI is not installed.
- **Stale copy:** the original OneDrive folder still holds an early docs-only copy and can be deleted.

## Remaining Tasks (Phase 2)

Database design review (`docs/02-database-design.md`), migrations, models, relationships, seeders, validation, API resources, error-handling envelope, logging.

## How to Run

See [README.md](../../README.md#quick-start). In short: `docker compose up -d --build`, then open http://localhost:3000.
