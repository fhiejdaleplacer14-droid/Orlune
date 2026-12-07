# ORLUNE — Proposed Architecture & Repository Structure

> Status: **Phase 1 implemented** (see [phases/phase-1-foundation.md](./phases/phase-1-foundation.md)). Folders for later phases are created as those phases begin.
> Requirements live in [`00-project-brief.md`](./00-project-brief.md).

## 1. Architectural Approach

**Monorepo, two applications, one database.** Keeps frontend and backend responsibilities separate (Rule 5) while sharing one Git history, one Docker Compose file, and one set of docs. No microservices.

```
Browser ──▶ Next.js (SSR/SSG, port 3000) ──REST /api/v1──▶ Laravel API (port 8000) ──▶ PostgreSQL (5432)
                │                                               │
                └── Cloudinary (delivery)         Cloudinary (signed upload, backend-authorised)
```

- **frontend/** — Next.js App Router, TypeScript, Tailwind. Public site and admin dashboard live in one app, separated by route groups and layouts.
- **backend/** — Laravel API-only. Business logic lives in Actions/Services, not controllers. Versioned under `/api/v1`.
- **PostgreSQL** — sole database. Persistent Docker volume.
- **Admin auth** — Laravel Sanctum, SPA cookie auth (ADR-0001). Installed in Phase 3.

## 2. Top-Level Layout

```
orlune/
├── README.md                  # Project entry point: what, why, quick start
├── .gitignore
├── .editorconfig
├── .env.example               # Root compose variables (no secrets)
├── docker-compose.yml         # Local dev: frontend, backend, postgres
├── Makefile                   # Common commands: make up / down / test / migrate
│
├── docs/                      # All project documentation
├── frontend/                  # Next.js application
├── backend/                   # Laravel API
├── docker/                    # Dockerfiles and service config
├── scripts/                   # Dev/ops helper scripts
├── tests/                     # Cross-app end-to-end tests
└── .github/                   # CI workflows, PR/issue templates
```

## 3. `docs/`

```
docs/
├── 00-project-brief.md        # Full requirements (source of truth)
├── 01-architecture.md         # This file
├── 02-database-design.md      # ERD + schema review (required before migrations)
├── 03-api-reference.md        # Endpoint contracts and response envelope
├── 04-design-system.md        # Palette, typography, spacing, components
├── 05-security.md             # Threat model, auth, upload rules
├── 06-seo-pinterest.md        # SEO checklist, Pin strategy
├── 07-deployment.md           # Hosting, env secrets, backups, recovery
├── decisions/                 # Architecture Decision Records (ADR-0001-*.md)
└── phases/                    # One report per phase (summary, files, tests, limits)
    ├── phase-1-foundation.md
    └── ...
```

## 4. `frontend/` (Next.js, App Router)

```
frontend/
├── package.json
├── tsconfig.json
├── next.config.ts
├── tailwind.config.ts
├── .env.example
├── public/                    # Static assets, favicon, robots fallbacks
└── src/
    ├── app/
    │   ├── (public)/          # Public site layout (header, footer, disclosure)
    │   │   ├── page.tsx                 # Homepage
    │   │   ├── explore/
    │   │   ├── products/[slug]/
    │   │   ├── categories/[slug]/
    │   │   ├── brands/
    │   │   ├── collections/[slug]/
    │   │   ├── blog/
    │   │   ├── blog/[slug]/
    │   │   ├── about/
    │   │   ├── contact/
    │   │   └── legal/{privacy,terms,affiliate-disclosure,cookies}/
    │   ├── (admin)/admin/     # Admin layout with its own navigation
    │   │   ├── login/
    │   │   ├── dashboard/
    │   │   ├── products/
    │   │   ├── categories/
    │   │   ├── brands/
    │   │   ├── articles/
    │   │   ├── collections/
    │   │   ├── affiliates/
    │   │   ├── media/
    │   │   ├── analytics/
    │   │   └── settings/
    │   ├── sitemap.ts
    │   ├── robots.ts
    │   └── layout.tsx
    ├── components/
    │   ├── ui/                # Primitives: Button, Input, Skeleton, EmptyState
    │   ├── layout/            # Header, Footer, Breadcrumbs, Wordmark
    │   ├── product/           # ProductCard, Gallery, ProsCons, AffiliateButton
    │   ├── article/           # ArticleCard, TableOfContents, ShareBar
    │   ├── collection/
    │   └── admin/             # Tables, forms, editor, media picker
    ├── lib/
    │   ├── api/               # Typed API client, one module per resource
    │   ├── seo/               # Metadata + JSON-LD helpers
    │   ├── cloudinary/        # URL/transform helpers (no secrets)
    │   └── utils/
    ├── hooks/
    ├── types/                 # Shared API/domain TypeScript types
    ├── config/                # Site constants, nav definitions
    └── styles/                # Design tokens, globals
```

Conventions: `kebab-case` files, `PascalCase` components, feature-grouped components, server components by default.

## 5. `backend/` (Laravel, API-only)

Standard Laravel skeleton, extended with these conventions:

```
backend/
├── composer.json
├── .env.example
├── app/
│   ├── Actions/               # Single-purpose business operations (e.g. PublishArticle)
│   ├── Services/              # Cloudinary, ClickTracking, Search
│   ├── Enums/                 # ContentStatus, UserRole, LinkStatus
│   ├── Models/
│   ├── Policies/              # Authorization rules
│   ├── Http/
│   │   ├── Controllers/Api/V1/
│   │   │   ├── Public/        # Products, Articles, Collections, AffiliateClicks…
│   │   │   └── Admin/         # Auth, Dashboard, Products, Media, Settings…
│   │   ├── Requests/          # FormRequest validation (Public/ and Admin/)
│   │   ├── Resources/         # Explicit API serialization (Public/ and Admin/)
│   │   └── Middleware/
│   └── Exceptions/            # Consistent JSON error handling
├── config/
├── database/
│   ├── migrations/
│   ├── factories/
│   └── seeders/
├── routes/
│   ├── api.php                # Includes v1 route files
│   └── api/v1/
│       ├── public.php
│       └── admin.php
└── tests/
    ├── Feature/{Public,Admin}/
    └── Unit/
```

Rules baked in: controllers stay thin; every endpoint has a FormRequest and a Resource; public queries always scope to published content; policies enforce authorization server-side.

## 6. Infrastructure & Tooling

```
docker/
├── backend/Dockerfile         # PHP 8.5 CLI + pdo_pgsql (dev); production image in Phase 7
├── frontend/Dockerfile        # Node
└── postgres/init/             # Optional init SQL (dev only)

scripts/
├── setup.sh                   # First-run bootstrap
└── backup-db.sh               # Documented backup helper

tests/
└── e2e/                       # Playwright: admin login, product CRUD, upload,
                               # article publish, browsing, affiliate click

.github/
├── workflows/                 # ci.yml: backend tests, frontend lint/tests, build
├── PULL_REQUEST_TEMPLATE.md
└── ISSUE_TEMPLATE/
```

## 7. Environment & Secrets

- `.env.example` at root, `frontend/`, and `backend/`: committed, placeholder values only.
- Real `.env` files: git-ignored. Cloudinary secrets and DB passwords only ever in backend/runtime env.
- Frontend exposes only `NEXT_PUBLIC_*` values (API base URL, Cloudinary cloud name).

## 8. Git Conventions

- Branches: `main` (stable), `phase/N-name`, `feature/...`.
- Commits: Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`).
- One PR per phase minimum; phase report in `docs/phases/` must accompany it.

## 9. Prerequisites (verified 2026-12-02)

| Tool | Status | Needed for |
|---|---|---|
| Git 2.55 | ✅ Installed | Version control |
| Docker 29.9 + Compose v5.7 | ✅ Installed | All services |
| Node.js 24 + npm 11 | ✅ Installed | Editor IntelliSense (app runs in Docker) |
| PHP / Composer | Not needed on host | Run inside the backend container |
| GitHub CLI (`gh`) | ❌ Not installed | Optional: remote repo and PRs |
| Cloudinary account | Pending | Needed from Phase 3 |

## 10. Decisions

Confirmed (see [`decisions/ADR-0001-foundation-choices.md`](./decisions/ADR-0001-foundation-choices.md)):

1. **Package manager:** npm.
2. **PHP/Composer:** Docker only. Latest stable Laravel and latest PHP version it supports, pinned in the backend Dockerfile (exact versions verified at Phase 1 start).
3. **Admin auth:** Laravel Sanctum, SPA cookie authentication.
4. **Git:** no automatic commits. Commits are made only when the user asks.

Still open:

5. **Rich text editor** for articles (e.g. Tiptap) — decide in Phase 5.
6. **Hosting targets** — decide before Phase 7; affects Dockerfile choices.
