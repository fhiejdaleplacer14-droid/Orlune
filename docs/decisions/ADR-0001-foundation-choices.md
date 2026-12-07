# ADR-0001: Foundation Choices

- **Status:** Accepted
- **Date:** 2026-12-02

## Decisions

| Area | Decision | Reason |
|---|---|---|
| Frontend package manager | npm | User preference; fewer tools to install. |
| PHP / Composer | Docker only; no local PHP install | Reproducible environment, nothing to install on the host. |
| Laravel / PHP versions | Laravel 13 with PHP 8.5, pinned in `docker/backend/Dockerfile` | User preference for latest. Laravel 13 officially supports PHP 8.3–8.5 (laravel/docs 13.x release notes); PHP 8.6 exists but is not yet supported. |
| Admin authentication | Laravel Sanctum, SPA cookie auth | First-party SPA, so cookies avoid storing tokens in browser JS and fit CSRF protection. |
| Project location | `C:devorlune`, not OneDrive | OneDrive syncing tens of thousands of dependency files made installs very slow. |
| Dev backend server | PHP built-in server with Laravel router, not `artisan serve` | `artisan serve` strips `DB_*` env vars from its workers, so Docker-provided credentials were lost. |
| Git workflow | No automatic commits | User controls history. Changes are staged/committed only on request. |

## Consequences

- All `composer` and `artisan` commands run inside the backend container (wrapped by `Makefile` targets).
- Frontend and backend must share a registrable domain in production (e.g. `orlune.com` and `api.orlune.com`) for cookie auth to work. Hosting choice in Phase 7 must respect this.
- `.github/` CI and docs will assume npm (`package-lock.json` committed).
