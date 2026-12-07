# Phase 2 — Database & Backend Foundation: Report

- **Status:** Complete, approved (Phase 3 started 2026-12-07)
- **Date:** 2026-12-07
- **Branch:** `phase/2-database`
- **Design:** [02-database-design.md](../02-database-design.md), approved 2026-12-07 with all five proposed changes

## Summary

The full ORLUNE schema exists in PostgreSQL with constraints enforced by the database itself. Eloquent models, relationships, factories and seeders are in place, plus a read-only public API (11 endpoints) that never exposes unpublished content. Tests now run against a real PostgreSQL test database, and the suite went from 113s to about 5s after a Docker performance fix.

## Database Changes

15 new migrations (`database/migrations/2026_12_07_1000*`) plus `role` on `users`:

`media`, `categories`, `brands`, `merchants`, `affiliate_programs`, `products`, `product_images`, `affiliate_links`, `articles`, `article_products`, `collections`, `collection_products`, `tags`, `article_tags`, `affiliate_clicks`, `site_settings`.

Enforced in PostgreSQL (not just in PHP):

| Rule | Mechanism |
|---|---|
| Valid status / role / type values | `CHECK` constraints |
| Unique slugs, unique Cloudinary ids | Unique indexes |
| Product rating 1–10 | `CHECK` |
| Affiliate URLs must be `https://` | `CHECK` |
| One primary affiliate link per product | Partial unique index |
| No duplicate product in an article/collection | Composite primary keys |
| Categories/brands with products can't be deleted | `ON DELETE RESTRICT` |
| Deleting a product removes its images and links but keeps click history | `CASCADE` / `SET NULL` |
| Images in use can't be deleted | `RESTRICT` on `media` |
| Full-text search | Generated `tsvector` columns + GIN indexes (products, articles) |
| No IP addresses stored | `affiliate_clicks` has no IP column; host-only referrer |

## Files Created or Modified

**Backend**
- `app/Enums/`: `UserRole`, `PublishStatus`, `ArticleStatus`, `ArticleType`, `CategoryStatus`, `ActiveStatus`, `EnumValues`
- `app/Models/`: base `Model`, 14 models, `Concerns/Publishable` (single definition of "publicly visible"), `Concerns/Searchable` (PostgreSQL full-text search)
- `app/Http/Controllers/Api/V1/Public/`: `Home`, `Product`, `Category`, `Brand`, `Article`, `Collection` controllers
- `app/Http/Requests/Public/`: `ProductIndexRequest`, `ArticleIndexRequest`, `PaginationRequest`
- `app/Http/Resources/Public/`: explicit serialization for every public shape (no raw models returned)
- `app/Providers/AppServiceProvider.php`: `public-api` rate limiter (120/min/IP); Eloquent strict mode outside production
- `bootstrap/app.php`: generic JSON 404 (no model/route names leaked)
- `routes/api/v1/public.php`: 11 endpoints
- `database/factories/`: 13 factories with states (`published`, `archived`, `publishedInFuture`, `scheduled`, `primary`, `inactive`, `admin`)
- `database/seeders/`: `SiteSettingsSeeder`, `AdminUserSeeder` (credentials from env or random, never hardcoded), `DevelopmentSeeder` (local/testing only; refuses production)
- `phpunit.xml`: tests use PostgreSQL `orlune_testing`
- `.env.example`: daily rotating logs (14 days)

**Infrastructure**
- `docker-compose.yml`: `vendor/` in a Docker volume; PHP dev ini mounted; Postgres init script
- `docker/backend/php/dev.ini`: OPcache incl. CLI file cache
- `docker/postgres/init/01-create-testing-db.sh`: creates `orlune_testing` on fresh volumes

**Docs:** `02-database-design.md` (approved), `03-api-reference.md` (rewritten), this report.

## API Endpoints Created

`GET /api/v1/home`, `/products`, `/products/{slug}`, `/categories`, `/categories/{slug}`, `/brands`, `/articles`, `/articles/{slug}`, `/collections`, `/collections/{slug}` (plus `/health` from Phase 1). Details in [03-api-reference.md](../03-api-reference.md).

## Tests Executed

`php artisan test`: **47 passed, 152 assertions, ~5s**, against PostgreSQL.

| Suite | Covers |
|---|---|
| `Database/SchemaConstraintsTest` (11) | unique slugs, CHECK constraints, https-only links, single primary link, restrict/cascade/set-null rules, composite keys |
| `Database/ModelBehaviourTest` (10) | published scope (draft/archived/future excluded), scheduled articles going live, reading time, pivot ordering, full-text ranking, search injection safety, role not mass-assignable, password hashing |
| `Database/SeederTest` (3) | full seed runs, seeded affiliate URLs only use `.example`, dev seeder refuses production |
| `Public/ProductApiTest` (8) | only published listed, generic 404, filters + search, popularity sort, validation (422), no affiliate URLs / internal fields in JSON, inactive offers excluded, related products published only |
| `Public/ContentApiTest` (9) | articles incl. scheduled, embedded products published only, type filter + validation, collections, hidden categories, brands, home, rate-limit headers |
| `Public/HealthTest` (4), `ExampleTest` (1) | Phase 1 |

Also: `pint` (code style) clean, `migrate:fresh --seed` clean, live endpoints return 200 / 404 / 422 as expected.

## Acceptance Criteria

- [x] Migrations run successfully
- [x] Relationships work correctly
- [x] Invalid data is rejected (by request validation and by database constraints)
- [x] Public APIs do not expose unpublished content
- [x] Database constraints work as intended

## Known Limitations

- **Article HTML is stored as-is.** Sanitization on save comes with the article editor (Phase 5). Until then only seeders write content, so there is no exposure yet.
- **No admin API yet:** Phase 3. Admin user creation is seeder-only.
- **Pivot inserts must include every pivot column** (e.g. `note`) when attaching several products at once. A PostgreSQL multi-row insert needs equal-length rows, so admin code in Phase 5 must account for this.
- **Homepage "featured" picks** use newest/most-clicked for now; curated picks from site settings arrive in Phase 5.
- **Host `vendor/` folder is now only for editor IntelliSense.** The container uses its own copy in a Docker volume. After `composer require`, run it inside the container (`make composer c="require …"`).
- **Existing Postgres volumes** don't run init scripts. The `orlune_testing` database was created manually here; fresh clones get it automatically.

## How to Run

```bash
docker compose up -d
docker compose exec backend php artisan migrate:fresh --seed   # prints a one-time local admin password
docker compose exec backend php artisan test
curl http://localhost:8000/api/v1/products?per_page=3
```
