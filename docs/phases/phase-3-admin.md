# Phase 3 — Admin Authentication & Management: Report

- **Status:** Complete, merged to `main` 2026-12-07
- **Date:** 2026-12-07
- **Branch:** `phase/3-admin`

## Summary

ORLUNE now has a working admin at `/admin`. Staff sign in with a Laravel session cookie and manage categories, brands, products, images, merchants, affiliate programs and affiliate links. Every admin endpoint needs a session and the right role. Uploads go straight from the browser to Cloudinary, and the API checks each one before accepting it. Affiliate links must be `https://`. Records that are still in use can't be deleted, and the admin says what to do instead.

The work also fixed a Phase 1 bug: running the tests inside Docker wiped the local dev database (see [Fixed along the way](#fixed-along-the-way)).

## Acceptance Criteria

- [x] **Unauthenticated users can't reach admin endpoints.** Every route except `/login` returns 401 without a session. Bearer tokens are ignored.
- [x] **Admins can manage products.** Create, edit, publish, schedule and archive, with gallery order, specifications, pros and cons, SEO fields and affiliate links.
- [x] **Uploads are secure.** Uploads use signed parameters that only allow the ORLUNE folder and JPG, PNG, WebP or AVIF. The server reads each file's format and size from Cloudinary itself and deletes anything over 10 MB or in another format.
- [x] **Affiliate links are validated.** Only `https://` URLs are accepted, at most 2048 characters, with no username or password inside. The database enforces https too. Each product has at most one primary link.
- [x] **Admin actions are protected.** Writes need a CSRF token. Roles are enforced on the server (editors can't touch affiliate data). Login is limited to 5 attempts per minute, and the admin API to 300 requests per minute per user.

## What Was Built

### Authentication and authorization

- **Sanctum SPA cookie authentication**, as decided in ADR-0001. The session cookie belongs to the API origin, and CSRF uses the `XSRF-TOKEN` cookie plus the `X-XSRF-TOKEN` header. Personal access tokens are switched off.
- Login regenerates the session ID. Logout invalidates the session and rotates the CSRF token.
- A login request with no session (that is, not from the admin app's origin) is refused with 403.
- **Gates:**
  - `manage-catalog` (admin and editor): dashboard, categories, brands, products, media.
  - `manage-affiliates` (admin only): merchants, programs, links.
- **Rate limiters:**
  - `admin-login`: 5 per minute, keyed by email and IP.
  - `admin-api`: 300 per minute per user.

### Admin API (40 routes)

Full reference: [03-api-reference.md → Admin Endpoints](../03-api-reference.md#admin-endpoints).

| Area | Highlights |
|---|---|
| Dashboard | Totals, most-clicked products (30 days), latest published articles |
| Categories, brands | Search and pagination. Slugs are generated when left empty. Delete is blocked (409) while products or articles use them |
| Products | Filter by status, category or brand. Publishing with no date publishes now; a future date schedules. Gallery updates replace the whole gallery in a single transaction. Delete is blocked once a product has click history or appears in articles or collections |
| Media | Signed direct upload, then server-side check and registration. Alt text editing. Delete is blocked while an image is used anywhere, and deleting also removes it from Cloudinary |
| Merchants, programs | https-only merchant website. Tracking configuration stored as name/value pairs |
| Affiliate links | Belong to a product. Making one primary demotes the old primary in the same transaction. Links with clicks can only be set inactive |

### Admin interface (`/admin`)

- Sign-in page.
- A session check that sends signed-out users to sign-in.
- A sidebar whose Affiliates section only appears for admins.
- **Screens:** dashboard, list/new/edit for every resource, and a media library.
- **Product editor:**
  - gallery with upload, pick-from-library, reorder and per-image alt text
  - specifications, pros and cons, publishing and SEO
  - an affiliate links panel, shown to admins only
- **Shared behaviour:**
  - Field errors from the API appear under each field, with a summary next to the sticky Save button.
  - Deleting takes two clicks, with no browser dialogs.
  - When a delete is refused, the API's explanation is shown.
- The admin is excluded from search engines (`robots: noindex`).

## Files Created or Modified

**Backend**

- `app/Http/Controllers/Api/V1/Admin/`: `Auth`, `Dashboard`, `Category`, `Brand`, `Product`, `Media`, `Merchant`, `AffiliateProgram`, `AffiliateLink` controllers.
- `app/Http/Requests/Admin/`:
  - `Login`, `Index`, `ProductIndex`
  - one request per resource
  - `RegisterMedia`, `UpdateMedia`
  - `Concerns/GeneratesSlug`
- `app/Http/Resources/Admin/`: 8 resources (explicit fields only).
- `app/Models/Media.php`: `REFERENCES` and `isInUse()` (where an image can be used).
- `app/Models/AffiliateLink.php`: `affiliateClicks()`.
- `app/Providers/AppServiceProvider.php`: gates, rate limiters, `Http::cloudinary()` client, bearer tokens disabled.
- `bootstrap/app.php`: `statefulApi()`.
- `config/services.php` and `.env.example`: `CLOUDINARY_*`.
- `routes/api/v1/admin.php` (new) and `routes/api.php`.
- Migrations:
  - `2026_12_07_112309_revoke_public_execute_on_supabase_functions`: fixes a Supabase advisor warning (see [07-deployment.md](../07-deployment.md)).
  - `2026_12_07_113425_add_uploaded_by_index_to_media_table`: index for the `media.uploaded_by` foreign key.
- `phpunit.xml`: tests always use `orlune_testing` (see below).
- `composer.json` and `composer.lock`: Laravel Boost (dev only, installed by the project owner).

**Frontend**

- `src/lib/admin/`:
  - `client.ts`: cookie and CSRF requests, with one automatic retry on 419.
  - `media.ts`: signed upload and thumbnail URLs.
  - `types.ts`.
  - `use-admin-query.ts`.
- `src/components/admin/`: UI kit (`ui.tsx`), shared form/list helpers (`resource.tsx`), session, shell, image fields, plus one screen file per resource.
- `src/app/admin/`: 20 route files (layouts, sign-in, dashboard, media, and list/new/edit for 5 resources).

**Docs**

- `03-api-reference.md`: admin section.
- `07-deployment.md`: Supabase status.
- `README.md`: status, admin URL, Cloudinary and Turbopack notes.
- This report.

## Tests

`php artisan test`: **116 passed, 435 assertions** (64 of them new admin tests), against PostgreSQL `orlune_testing`.

| Suite | Covers |
|---|---|
| `Admin/AuthTest` (9) | Login and logout, wrong password, login rate limit, no session from foreign origins, bearer tokens ignored, `/me` |
| `Admin/AuthorizationTest` | Role matrix (admin, editor) across catalog and affiliate areas. Guests get 401 everywhere |
| `Admin/CategoryManagementTest`, `BrandManagementTest` | CRUD, generated, taken and malformed slugs, unknown logo rejected, delete blocked while in use, search wildcards matched literally |
| `Admin/ProductManagementTest` (12) | Create and update, filters, publish now or schedule or unpublish, gallery kept or replaced and reordered, invalid content rejected, delete blocked by clicks or articles |
| `Admin/AffiliateManagementTest` | Editors refused, https-only merchant and link URLs, embedded credentials rejected, primary demotion, delete blocked by clicks |
| `Admin/MediaManagementTest` (11) | Exact signature without the secret, 503 without keys, metadata read from Cloudinary, oversize or wrong-format upload destroyed, outside-folder refused, duplicate registration, delete blocked while in use, Cloudinary failure keeps the record |
| `Admin/DashboardTest` | Totals and most-clicked products |
| `Database/SupabaseFunctionLockdownTest` (2) | `PUBLIC` can't execute existing or future functions |

**Also checked:**

- Pint is clean.
- `tsc --noEmit` and `eslint src` are clean.
- A manual pass in Chrome against the dev stack:
  - signed-out redirect, and sign-in through the real cookie and CSRF flow
  - dashboard and product list
  - product validation (rating 11 and 8.5 rejected, 9 saved)
  - adding an affiliate link (an `http://` URL is rejected, a primary `https://` link demotes the old primary)
  - deleting a link with clicks and a category with products are both refused with an explanation
  - media library, and the upload endpoint's "not set up" reply
  - unauthenticated API call returns 401
- **A real Cloudinary round trip** (2026-12-07, with the project's keys): an 800×600 PNG uploaded from the media library landed in the `orlune/` folder, and its stored size, format and dimensions matched the file exactly. Alt text saved. Deleting it removed the record, and Cloudinary then returned 404 for the file.

## Fixed along the way

- **The tests wiped the local dev database.**
  - The backend container exports `DB_DATABASE=orlune` as a real environment variable, and Laravel reads `$_SERVER` before `$_ENV`. PHPUnit's forced `<env>` only sets `$_ENV`, so tests inside Docker ran `migrate:fresh` on the dev database instead of `orlune_testing`. This dates from Phase 1, so the Phase 2 note "tests use `orlune_testing`" was only true outside Docker.
  - **Fix:** `<server>` entries in `phpunit.xml`.
  - **Verified:** after re-seeding, a full test run left the dev data intact.
- Admin forms polish found during the browser pass:
  - The rating input now says whole numbers only.
  - "Saved." appears next to the Save button.
  - URL fields no longer start pre-filled with `https://`, which doubled up the scheme on paste.
  - The media library page no longer offers "Choose from library" on itself.

## Production database

- Migration `112309` (function lockdown) is applied to Supabase, and the advisor is clean.
- Migration `113425` (media index) is applied to Supabase (2026-12-07), and the advisor no longer reports the missing index.
- **No admin user exists in production yet.** Create one with `AdminUserSeeder`, setting both `ADMIN_EMAIL` and `ADMIN_PASSWORD`.

## Known Limitations

- **Cloudinary keys are needed per environment.** Without `CLOUDINARY_*` in `backend/.env`, uploading returns "Image uploads are not set up yet" and the rest of the admin still works. Production keys are set in Phase 7.
- **No admin activity log.** Who changed what, and when, is not recorded yet.
- **No user management.** Admins and editors are created by seeder or tinker. There is no password reset or "remember me".
- **Dropdowns load the first 100** categories, brands and programs. That's fine at the current scale; searchable pickers can replace them later.
- **Articles, collections, tags and site settings** have no admin screens yet. That's Phase 5.
- **An expired session (120 minutes) sends the user to sign-in**, and unsaved form changes are lost.
- **Editor role** is verified by tests, not in the browser.
- **Docker dev on Windows:** Turbopack doesn't notice file changes through the bind mount, so run `docker compose restart frontend` after editing. After a restart, run `npx next typegen` before `tsc`, because the restart regenerates route types for visited routes only.

## How to Run

```bash
docker compose up -d
docker compose exec backend php artisan migrate --seed   # prints a one-time local admin password
# open http://localhost:3000/admin
docker compose exec backend php artisan test
```
