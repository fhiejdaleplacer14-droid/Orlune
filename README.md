# ORLUNE

> Discover More. Choose Better.

A premium, editorial product discovery and affiliate platform. Visitors browse curated products, collections, reviews, and buying guides, then are redirected to external marketplaces through affiliate links. ORLUNE does not sell, ship, or process payments.

**Stack:** Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 · Laravel 13 (PHP 8.5) · PostgreSQL 17 · Cloudinary · Docker

## Status

- Phase 1 (Project Foundation): complete, see [report](docs/phases/phase-1-foundation.md)
- Phase 2 (Database & Backend Foundation): complete, see [report](docs/phases/phase-2-database-backend.md)
- Phase 3 (Admin Authentication & Management): complete, see [report](docs/phases/phase-3-admin.md)
- Phase 4 (Public Website): complete, see [report](docs/phases/phase-4-public.md)
- Phase 5 (Content Management & Affiliate Tracking): complete, see [report](docs/phases/phase-5-content.md)
- Phase 6 (SEO, Performance & Quality Assurance): complete, see [report](docs/phases/phase-6-seo-qa.md)

## Quick Start

Prerequisites: Docker Desktop (running), Git. Node.js is optional (only for editor IntelliSense).

```bash
# 1. Environment files (never committed)
cp .env.example .env                    # set DB_PASSWORD to a random value
cp backend/.env.example backend/.env
docker compose run --rm backend php artisan key:generate

# 2. Start everything
docker compose up -d --build            # or: make up

# 3. Prepare the database (seeds sample data locally and prints a one-time admin password)
docker compose exec backend php artisan migrate --seed
```

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Admin | http://localhost:3000/admin (sign in with the seeded admin) |
| API | http://localhost:8000/api/v1 |
| API health | http://localhost:8000/api/v1/health |
| PostgreSQL | localhost:5432 (credentials from `.env`) |

The first `docker compose up` installs PHP dependencies into a Docker volume, so the API takes a minute to respond the first time.

The public site lives at http://localhost:3000 (home, explore, products, categories, brands, collections, blog, about, contact and legal pages). If the API is down, pages show a calm "temporarily unavailable" message instead of failing, and the site still builds without an API (the Netlify case).

Image uploads in the admin need Cloudinary keys: set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET` in `backend/.env`. Without them the admin works, but uploading returns "Image uploads are not set up yet".

The frontend dev server runs Turbopack, which does not see file changes through the Docker bind mount on Windows. After editing frontend files, or adding a new page, run `docker compose restart frontend`.

### Common commands

| Command | Purpose |
|---|---|
| `make up` / `make down` | Start / stop the stack |
| `make logs` | Follow all logs |
| `make test-backend` | Run Laravel tests |
| `make artisan c="route:list"` | Any artisan command |
| `make npm c="run lint"` | Any npm command in the frontend container |
| `cd frontend && npm test` | Frontend unit and component tests (Vitest), run on the host |

Without `make` (Windows), run the `docker compose ...` command shown in the [Makefile](Makefile).

## Project Layout

```
backend/    Laravel 13 API (versioned under /api/v1)
frontend/   Next.js App Router (public site + admin)
docker/     Dockerfiles
docs/       Brief, architecture, API, design system, ADRs, phase reports
```

## Documentation

| Doc | Purpose |
|---|---|
| [docs/00-project-brief.md](docs/00-project-brief.md) | Full requirements and phase plan |
| [docs/01-architecture.md](docs/01-architecture.md) | Architecture and folder structure |
| [docs/02-database-design.md](docs/02-database-design.md) | Database schema and constraints |
| [docs/03-api-reference.md](docs/03-api-reference.md) | API conventions and endpoints |
| [docs/04-design-system.md](docs/04-design-system.md) | Colors, typography, icons |
| [docs/07-deployment.md](docs/07-deployment.md) | Production database (Supabase) and deployment |
| [docs/decisions/](docs/decisions/) | Architecture decision records |
| [docs/phases/](docs/phases/) | Per-phase reports |

## Development Phases

1. Project Foundation
2. Database & Backend Foundation
3. Admin Authentication & Management
4. Public Website
5. Content Management & Affiliate Tracking
6. SEO, Performance & QA
7. Production Deployment & Launch

Each phase is reviewed, tested, documented, and approved before the next begins.
