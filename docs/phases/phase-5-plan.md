# Phase 5 — Content Management and Affiliate Tracking: Plan

- **Status:** Approved 2026-12-08 ("Continue then"), in progress
- **Branch:** `main` (the project works on main only, from 2026-12-08)
- **Brief:** [00-project-brief.md](../00-project-brief.md) §5 (admin dashboard: articles, collections, analytics, settings), §8 (affiliate tracking) and §12 Phase 5

## Goal

Give the owner everything needed to run ORLUNE without touching code: write and publish articles, build collections, manage tags and site settings, read contact messages, and see honest reports of which products, articles and sources bring visitors and store clicks.

**Acceptance (from the brief):**

- Administrators can publish articles.
- Published content appears publicly.
- Affiliate clicks are recorded correctly.
- Click tracking does not claim to represent confirmed sales.
- Analytics use actual database records.

## What already exists

- **Tables:** `articles` (draft, scheduled, published, archived; cover; SEO; reading time), `article_products` (order, note), `collections` and `collection_products` (order), `tags` and `article_tags`, `affiliate_clicks`, `site_settings` (key and JSON value), `contact_messages`.
- **Scheduling:** articles with status `scheduled` go public on their own once `published_at` passes. No timer job is needed.
- **Admin (Phase 3):** sign-in, roles (`manage-catalog` for admins and editors, `manage-affiliates` for admins only), and screens for products, categories, brands, media and affiliates. Shared form, list, image-picker and delete patterns live in `src/components/admin/`.
- **Clicks (Phase 4):** every store click is recorded by beacon, with no IP, no cookie and known bots skipped. The admin dashboard already lists the most-clicked products.
- **Public site (Phase 4):** cached pages tagged per resource (`articles`, `article:{slug}`, `home`, and so on), so a save can refresh exactly the pages it affects.
- **Missing:** page-view counting, an admin activity log, an article editor, preview, admin screens for collections, tags, settings and messages, and analytics reports.

## Steps

The riskiest work goes first: saving article HTML safely and the editor. Each step ends with its named check passing. Sizes: S ≈ 3–5 files, M ≈ 6–10.

### Part 1: Foundation

#### 1.1 Activity log (S)

- **Acceptance criteria:**
  - Creating, updating, publishing, archiving and deleting any managed record writes one row: who, what action, which record (type, id and name), and when.
  - The dashboard's "Recent activity" list shows the latest 10.
- **Verification:** `php artisan test --filter=ActivityLog`
- **Files:** migration `admin_activities`, model, a small recorder used by the admin controllers, `DashboardController`, `dashboard.tsx`, tests
- **Blocked by:** none

#### 1.2 Instant refresh on save (S)

- **Acceptance criteria:**
  - Saving or deleting content refreshes the affected public pages straight away, instead of within minutes.
  - The refresh endpoint refuses requests without the shared secret.
  - A failed refresh never blocks the save; the pages still update within minutes.
- **Verification:** `php artisan test --filter=Revalidat`; `npm test`; manual: edit a product title in the admin, then reload its public page.
- **Files:** `frontend/src/app/api/revalidate/route.ts`, a Laravel `PublicSiteCache` service called after admin writes, `REVALIDATE_SECRET` in both `.env.example` files, tests
- **Blocked by:** none

### Part 2: Articles

#### 2.1 Article admin API (M)

- **Acceptance criteria:**
  - List (search, status, type, category, tag), create, read, update, delete. Slug is generated when empty. Reading time is computed from the text.
  - Article HTML is cleaned on save: only headings, paragraphs, lists, quotes, links, bold, italic and images from ORLUNE's Cloudinary folder are kept. Links to other sites get `rel="noopener"`.
  - Tags are created on the fly from names. Recommended products keep their order and notes.
- **Verification:** `php artisan test --filter=ArticleManagement`
- **Files:** `Admin/ArticleController`, requests, resource, `ArticleHtmlSanitizer`, routes, tests
- **Blocked by:** none

#### 2.2 Rich text editor (M)

- **Acceptance criteria:**
  - Headings (H2, H3), bold, italic, bulleted and numbered lists, quotes, links and images picked from the media library.
  - A toolbar usable by keyboard, with clear labels. Comfortable for long articles: sticky toolbar and a word count.
  - Produces the same HTML the sanitizer keeps, so nothing disappears on save.
- **Verification:** component tests; `tsc`; manual writing session in the browser.
- **Files:** `src/components/admin/rich-text-editor.tsx` and its test
- **Blocked by:** none

#### 2.3 Article screens (M)

- **Acceptance criteria:**
  - List with search and filters.
  - Editor page: title, slug, type, category, tags, excerpt, cover image, body, recommended products (search, add, reorder, note), SEO title and description, and status: draft, publish now, schedule, or archive.
- **Verification:** browser check: write, schedule and publish an article, and see it appear on the public site.
- **Files:** `src/components/admin/articles.tsx`, `src/app/admin/(panel)/articles/*`, admin types, shell navigation
- **Blocked by:** 2.1, 2.2

#### 2.4 Preview before publishing (S)

- **Acceptance criteria:**
  - "Preview" opens the draft exactly as the public article page would show it, behind admin sign-in, marked as a preview and excluded from search engines.
  - Clicks and views in a preview are never counted.
- **Verification:** browser check of a draft preview; a test that the preview endpoint needs a session.
- **Files:** `Admin/ArticleController@preview`, `src/app/admin/(panel)/articles/[id]/preview/page.tsx`, reuse of the public article components
- **Blocked by:** 2.3

### Part 3: Collections and tags

#### 3.1 Collections (M)

- **Acceptance criteria:**
  - Create, edit, delete, publish and unpublish. Cover image, description and SEO.
  - Add and remove products, and reorder them.
- **Verification:** `php artisan test --filter=CollectionManagement`; browser check.
- **Files:** `Admin/CollectionController`, requests, resource, routes, tests, `src/components/admin/collections.tsx`, routes under `src/app/admin/(panel)/collections/`
- **Blocked by:** 1.1, 1.2

#### 3.2 Tags (S)

- **Acceptance criteria:**
  - List with article counts. Rename (with slug) and delete; deleting removes the tag from its articles only.
- **Verification:** `php artisan test --filter=TagManagement`
- **Files:** `Admin/TagController`, request, resource, tests, `src/components/admin/tags.tsx`, route
- **Blocked by:** 2.1

### Part 4: Settings and messages

#### 4.1 Website settings (M)

- **Acceptance criteria:**
  - Edit the site name, tagline, contact email, social links, default SEO title and description, affiliate disclosures, and homepage picks (one featured article and up to 4 collections).
  - The public site uses them. Empty picks fall back to the newest content, as now.
- **Verification:** `php artisan test --filter=Settings`; browser check of the homepage after changing the picks.
- **Files:** `Admin/SettingsController`, request, `HomeController`, tests, `src/components/admin/settings.tsx`, route
- **Blocked by:** 1.2

#### 4.2 Contact inbox (S)

- **Acceptance criteria:**
  - List newest first, with an unread count in the navigation. Opening a message marks it read; it can be marked unread or deleted.
- **Verification:** `php artisan test --filter=ContactInbox`; browser check.
- **Files:** `Admin/ContactMessageController`, resource, tests, `src/components/admin/messages.tsx`, route
- **Blocked by:** none

### Part 5: Analytics

#### 5.1 Page-view counting (M)

- **Acceptance criteria:**
  - Each public page sends one count when opened: the page type, the product, article or collection it shows, and the host of the site the visitor came from (for example `pinterest.com`).
  - Counts are stored as daily totals: no IP, no cookie, no visitor ID. Bots are skipped and requests are rate-limited.
  - Admin previews and browsers where an admin has signed in don't count. The same rule is added to store clicks.
  - The privacy and cookies pages describe this accurately. The stale "View on Amazon" wording is corrected.
- **Verification:** `php artisan test --filter=PageView`; `npm test`; browser check that one page open adds one count.
- **Files:** migration `page_view_days`, `PageViewController`, request, rate limiter, `src/components/site/track-view.tsx`, `buy-buttons.tsx`, privacy and cookies pages, tests
- **Blocked by:** none

#### 5.2 Reports API (M)

- **Acceptance criteria:**
  - For any date range: total page views, product page views, store clicks, a day-by-day trend, most-viewed and most-clicked products, article performance (views and clicks from each article), and top traffic sources.
  - Every number comes from database rows. Nothing is estimated.
- **Verification:** `php artisan test --filter=Analytics` with fixed data and exact expected numbers.
- **Files:** `Admin/AnalyticsController`, request, tests
- **Blocked by:** 5.1

#### 5.3 Analytics screen (M)

- **Acceptance criteria:**
  - Date range presets (7, 30 and 90 days) plus custom dates. Totals, a simple trend chart, and the ranked tables.
  - A clear note: "A click means someone opened the store. It doesn't mean they bought anything. Sales and commission are in your Amazon Associates reports."
  - The dashboard's totals link to the full reports.
- **Verification:** browser check against the numbers in the database.
- **Files:** `src/components/admin/analytics.tsx`, route, shell navigation
- **Blocked by:** 5.2

### Part 7: Affiliate-style public site (added 2026-12-08)

The owner asked: "this website is for affiliate marketing so make it look like one, user friendly". Affiliate review sites help a reader decide quickly: the top picks come first, each with a short reason, a rating and a store button.

#### 7.1 Picks and verdicts (M)

- **Acceptance criteria:**
  - Articles open with an "Our top picks" box: each pick shows its badge ("Best overall", "Best value", "Editor's pick", taken from the product note), photo, name, ORLUNE rating, one-line reason and store button.
  - Articles with 2 or more picks get a comparison table (pick, best for, rating, store button) that scrolls sideways on phones.
  - Product cards show their badge where an article or collection gave one, and the rating as stars.
  - Product pages open with a "Quick verdict" box beside the gallery: rating, the top pros and cons, and the store button.
- **Verification:** component tests; browser check at 390px and 1280px.
- **Files:** `src/components/article/*`, `src/components/product/*`, `src/components/ui/rating.tsx`, the article and product pages
- **Blocked by:** none

#### 7.2 Homepage and lists (S)

- **Acceptance criteria:**
  - A trust line under the hero: "Independent picks · Honest ratings · We may earn a commission".
  - "Top-rated picks" sits high on the homepage, with store buttons.
  - Category and collection pages lead with their best-rated pieces.
- **Verification:** browser check at 390px and 1280px; link crawl.
- **Files:** `src/app/(site)/page.tsx`, category and collection pages, the `home` endpoint if a top-rated list is needed
- **Blocked by:** 7.1

### Part 6: Verify and document (S)

- **Verification:**
  - `php artisan test`, `npm test`, `tsc`, `eslint`, and `npm run build` both with and without the API.
  - A full browser pass of every new admin screen, including keyboard use.
  - The new tables applied to the production database (approved in Q4).
- **Docs:** API reference, README, this plan's progress table, and the Phase 5 report.
- **Blocked by:** everything above, including Part 7

## Owner's answers (2026-12-08)

| # | Question | Answer |
|---|---|---|
| Q1 | Count page views? | **Yes**, the cookie-free way described in 5.1 |
| Q2 | Add Tiptap (editor) and Symfony HTML Sanitizer? | **Yes**, both |
| Q3 | Who can do what? | **One person runs everything** ("I would manage all, it's a 1 man work"). No separate editor permissions are designed. Content and analytics use the existing `manage-catalog` gate. Settings and the contact inbox are admin-only, which costs nothing because the owner is the admin |
| Q4 | What may be done at the end without asking again? | **Apply the new tables to the live database.** Committing and pushing stay with the owner |

## Assumptions (correct any now)

1. The logo and favicon stay as they are in code (the typeset wordmark from Phase 4). Settings don't upload them.
2. Recommended products are picked in a panel beside the article, with order and notes, as the public article page already shows them. Products aren't embedded inside the article text.
3. Images inside articles come from the media library, so they're stored on Cloudinary.
4. Collections are published or unpublished, without scheduling, as the brief lists.
5. No visitor IDs are kept, so a reader who opens a page twice counts twice. The reports say "page views", not "visitors".
6. Contact messages are kept until deleted by hand. Nothing is deleted automatically.
7. The activity log keeps every entry. The dashboard shows the latest 10.

## Decision log

| Decision | Chosen option | Why |
|---|---|---|
| Page views storage | Daily totals per page and source site, not one row per visit | Tiny on Supabase's free tier and holds no personal data |
| Staff exclusion | A flag in the browser set at admin sign-in, plus previews that never send counts | The public beacons deliberately carry no cookies, so the server can't see who is signed in |
| Charts | Simple bars drawn with plain HTML and CSS, no chart library | No new dependency for a few small charts |
| Affiliate look (2026-12-08) | Top-picks box, comparison table, badges, star ratings and a product verdict box, using the existing ratings and pick notes. No prices, no fake urgency, no invented scores | The owner asked for an affiliate-style, user-friendly site. Prices are left out by the Phase 4 rule (Amazon's content rules) |
| Saving refreshes pages | Laravel calls a secret-protected Next.js endpoint that refreshes the matching cache tags | Phase 4 promised instant refresh in this phase |
| Article picks on the page (during build) | Top-picks box near the top and a comparison table after the article; the product grid at the bottom now shows only when there is a single pick | Three lists of the same products on one page was repetitive |
| Collections order (during build) | Collections keep the order the editor sets in the picker; the form suggests putting the best-rated first | Re-sorting by rating would override the curation. Category pages do open best-rated first (new `top_rated` sort) |
| "Top rated" card badge (during build) | Shown for scores of 9 or 10 when the editor wrote no note | Uses only ORLUNE's own scores; an editor's note always wins |
| Preview location (during build) | `/admin/preview/articles/{id}`, full width with a "Preview" banner, outside the admin sidebar | Shows the article exactly as readers will, using the same component as the public page |

## Not yet specified

- **Production frontend refresh:** the live site can't receive refresh calls until the backend is hosted in Phase 7. Until then it updates within minutes, as now.
- **Phase 6 overlap:** sitemap, structured data and browser end-to-end tests stay in Phase 6.

## Always / Never

- **Always:**
  - Real database numbers.
  - Every admin write validated, role-checked and logged.
  - Keyboard-accessible admin screens.
  - Tests for every endpoint.
- **Never:**
  - Calling a click a sale, or showing estimated revenue.
  - Visitor cookies, IP addresses or third-party analytics scripts.
  - Saving article HTML that hasn't been cleaned.
  - Scraping stores.
  - New paid services.

## Progress

| Step | Status |
|---|---|
| Plan | Approved 2026-12-08 |
| Parts 1–5: backend (articles, collections, tags, settings, inbox, analytics, activity log, page views, refresh) | Done 2026-12-08 |
| Parts 2–5: admin screens | Done 2026-12-08 |
| Part 7: affiliate-style public site | Done 2026-12-08 |
| Part 6: verify, document, apply new tables to production | Done 2026-12-08 ([report](phase-5-content.md)) |
