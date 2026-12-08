# Phase 6 — SEO, Performance and Quality Assurance: Plan

- **Status:** Complete 2026-12-08. Report: [phase-6-seo-qa.md](phase-6-seo-qa.md)
- **Branch:** `main` (the project works on main only)
- **Brief:** [00-project-brief.md](../00-project-brief.md) §12 Phase 6

## Goal

Make every public page easy for search engines and social apps to understand, keep pages fast on phones, and prove the site is accessible and secure before it goes live in Phase 7.

**Acceptance (from the brief):**

- Important pages are indexable.
- Metadata is unique and correct.
- No broken internal links.
- No critical security vulnerabilities identified.
- Core user journeys work on mobile and desktop.

## What already exists

- **Titles and descriptions:** every public page sets its own title and description, and the detail pages set a canonical link. The homepage reads its text from Settings.
- **Images:** every image goes through `CloudinaryImage` (`next/image` with a Cloudinary loader), so the browser gets the width it needs, in a modern format.
- **Rate limits:** all public reads, clicks, page views, the contact form and the admin sign-in are already rate limited.
- **Missing:** a sitemap, robots.txt, structured data (JSON-LD), social share cards (Open Graph and X), security headers, a list of all published pages with their last-change dates, and written test, performance and security reports.

## Steps

Sizes: XS = 1–2 files, S = 3–5, M = 6–10. Riskiest first: the sitemap needs a new backend endpoint, and the indexing switch must never let a test site be indexed.

### Part 1: Search engines

#### 1.1 Sitemap data endpoint (S)

- **Acceptance criteria:**
  - `GET /api/v1/sitemap` returns the slug and last-change time of every *public* product, article, collection, category and brand (drafts, scheduled and archived are left out).
  - One cached response; it is refreshed whenever content is saved.
- **Verification:** `php artisan test --filter=Sitemap`
- **Files:** `Public/SitemapController`, `routes/api/v1/public.php`, a feature test, `docs/03-api-reference.md`
- **Blocked by:** none

#### 1.2 sitemap.xml and robots.txt (S)

- **Acceptance criteria:**
  - `/sitemap.xml` lists the static pages and every page from 1.1, with absolute URLs and `lastmod`.
  - `/robots.txt` blocks `/admin` and `/api`, and points to the sitemap.
  - When indexing is switched off (see the decision log), robots.txt blocks everything and every page also says `noindex`.
- **Verification:** `vitest` tests for the URL builders, then `curl` both files on a production build.
- **Files:** `src/app/sitemap.ts`, `src/app/robots.ts`, `src/config/site.ts`, `src/lib/api/public.ts`, root layout, tests
- **Blocked by:** 1.1

#### 1.3 Structured data (M)

- **Acceptance criteria:**
  - Product pages: `Product` with name, image, brand and the editor's rating as a `Review` (not as an `AggregateRating`, because ORLUNE has no visitor reviews).
  - Article pages: `Article` with headline, image, dates and author. Article picks: `ItemList`.
  - Every page with breadcrumbs: `BreadcrumbList`. Homepage: `WebSite` and `Organization`.
  - The JSON is escaped so that article text cannot break out of the script tag.
- **Verification:** `vitest` tests for the JSON builders, plus a check of 3 pages in the browser.
- **Files:** `src/lib/structured-data.ts` (+ test), a `JsonLd` component, product, article, homepage and listing pages
- **Blocked by:** none

#### 1.4 Social share cards (S)

- **Acceptance criteria:**
  - Every public page has Open Graph and X card tags.
  - Products and articles use their own image, cropped to 1200×630 by Cloudinary.
  - Other pages use a default ORLUNE card made with Next's built-in image generator (no new package).
- **Verification:** `vitest` for the metadata helper, plus `curl` of the page head on a production build.
- **Files:** `src/lib/metadata.ts` (+ test), `src/app/opengraph-image.tsx`, detail pages
- **Blocked by:** none

### Part 2: Quality checks

#### 2.1 Metadata and link audit (S)

- **Acceptance criteria:**
  - A script crawls the production build from `/` and reports any internal link that returns 404 or 500, and any two pages with the same title or description.
  - Everything it finds is fixed.
- **Verification:** `node scripts/crawl-check.mjs http://localhost:3000` exits 0
- **Files:** `frontend/scripts/crawl-check.mjs` (Node only, no new package), fixes where found
- **Blocked by:** 1.2

#### 2.2 Performance pass (S)

- **Acceptance criteria:**
  - Measured on a production build in Chrome, phone size, for the homepage, an article, a product page and Explore: LCP under 2.5 s, CLS under 0.1, no long blocking tasks over 200 ms.
  - The largest image above the fold on each of those pages is loaded with priority.
  - Fonts and icons are checked for waste.
- **Verification:** numbers recorded in the report (browser `PerformanceObserver`, no Lighthouse install).
- **Files:** as found (likely `priority` flags, `sizes` attributes, cache settings)
- **Blocked by:** none

#### 2.3 Accessibility pass (S)

- **Acceptance criteria:**
  - Each public page and the main admin screens are checked for: a single h1 and heading order, labels and names on every control, keyboard order and focus visibility, colour contrast, image alt text, and skip link.
  - Every serious issue is fixed. Minor ones are fixed if small, otherwise listed.
- **Verification:** browser pass, written into the report.
- **Files:** as found
- **Blocked by:** none

#### 2.4 Phone and desktop journeys (S)

- **Acceptance criteria:**
  - At 375 px and 1280 px wide: read an article and click a store link; browse Explore with filters and search; open a product; send the contact form; sign in to the admin and edit and publish an article.
  - There is no sideways scrolling, every tap target is usable, and no console errors appear.
- **Verification:** browser pass, written into the report.
- **Files:** as found
- **Blocked by:** 2.3

#### 2.5 Security review (M)

- **Acceptance criteria:**
  - Security headers on every page: `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options` and a basic CSP (`frame-ancestors`, `base-uri`, `form-action`, `object-src`); HSTS is applied in Phase 7, once the site is on a real domain.
  - Reviewed and tested: admin access rules (each role, signed out), mass assignment, article HTML sanitising, upload limits, CORS, Sanctum cookie settings, rate limits, error pages showing no stack traces in production, and secrets kept out of git and out of the frontend bundle.
  - `composer audit` and `npm audit` show no high or critical issues, or each one is explained.
  - Any gap found gets a test that fails before the fix.
- **Verification:** `php artisan test`, `curl -I` header check, both audits.
- **Files:** `next.config.ts`, backend tests, fixes as found
- **Blocked by:** none

#### 2.6 API behaviour tests (S)

- **Acceptance criteria:**
  - Every public endpoint is tested for bad input (unknown filter values, huge page numbers, odd slugs), so it gives a clean 404 or 422 and never a 500.
  - Every endpoint that should be rate limited is.
- **Verification:** `php artisan test --filter=Public`
- **Files:** `backend/tests/Feature/Public/*`
- **Blocked by:** 1.1

### Part 3: Finish

#### 3.1 Reports and docs (S)

- **Acceptance criteria:**
  - `docs/phases/phase-6-seo-qa.md` holds the test, performance, accessibility and security reports.
  - The API reference and README are updated.
  - All suites, `tsc`, `eslint`, Pint and `next build` pass.
- **Blocked by:** all

## Decision log

| Decision | Chosen option | Why |
| --- | --- | --- |
| Sitemap source | A small, dedicated API endpoint | The list endpoints cap at 48 items a page and don't return last-change dates. |
| Editor's rating in JSON-LD | `Review` by ORLUNE, not `AggregateRating` | There are no visitor reviews. Calling one editor score an aggregate breaks Google's rules. |
| CSP | Basic directives, no script rules | A strict script CSP needs a per-request nonce, which would turn off the cached pages (`cacheComponents`). |
| Performance tooling | Chrome's own timing APIs | Avoids adding Lighthouse as a dependency. |
| Indexing | Off until launch: an env flag `NEXT_PUBLIC_ALLOW_INDEXING=true` turns it on in Phase 7, on the real domain | Owner's choice 2026-12-08. Keeps the Netlify test address out of Google. |
| Default share image | ORLUNE text card made in code (`opengraph-image.tsx`) | Owner's choice 2026-12-08. |
| Focus ring | One global 2 px olive `:focus-visible` outline (base layer) | The browser default was under 1 px and took the text colour; the design system names olive for focus. Added during 2.3. |
| Phone timings | Not measured locally; PageSpeed Insights on the live site in Phase 7 | The Chrome window could not be resized, and a background popup gives unreliable timings. |
| Fix policy | Fix critical and serious findings in this phase; minor ones are fixed if small, otherwise listed | Keeps the phase bounded. |

## Not yet specified

- Phase 7: HSTS, the real domain, and the Search Console sign-up happen once the domain exists.

## Always / Never

- **Always:** test-first for code, accessible markup, no cookies, no new packages.
- **Never:** production database changes, deployment, paid tools, or changes to the visual design beyond accessibility fixes.

## Progress

| Step | Status |
| --- | --- |
| 1.1 Sitemap endpoint | Done: `GET /api/v1/sitemap`, 2 tests |
| 1.2 sitemap.xml and robots.txt | Done: 59 URLs; robots blocks all until `NEXT_PUBLIC_ALLOW_INDEXING=true` |
| 1.3 Structured data | Done: Product, Article, ItemList, BreadcrumbList, WebSite, Organization |
| 1.4 Social share cards | Done: own photo or the ORLUNE card on every page |
| 2.1 Metadata and link audit | Done: `scripts/crawl-check.mjs` finds 0 problems on 59 pages |
| 2.2 Performance | Done: LCP ≤ 0.8 s, CLS 0, no long tasks (desktop width; phone-network timing moves to Phase 7 with PageSpeed Insights) |
| 2.3 Accessibility | Done: contrast, focus ring and heading fixes; HTML check clean on 59 pages; keyboard pass clean |
| 2.4 Phone and desktop journeys | Done: public pages, contact form, store click, admin edit and publish at phone width |
| 2.5 Security review | Done: headers, route-wide auth tests, audits clean, secure cookie default |
| 2.6 API behaviour tests | Done: 2 bugs fixed (bad UTF-8 gave a 500; no page cap) |
| 3.1 Reports and docs | Done |
