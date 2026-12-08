# Phase 4 — Public Website: Plan

- **Status:** Approved 2026-12-07, complete 2026-12-08
- **Branch:** `phase/4-public`
- **Brief:** [00-project-brief.md](../00-project-brief.md) §4.A (public pages) and §12 Phase 4

## Goal

Replace the Phase 1 status page with the real ORLUNE website. Every page loads its content from the existing public API, works without login, and works on mobile.

**Acceptance (from the brief):**

- Public pages work without login.
- Product information comes from the backend.
- No placeholder content remains.
- Mobile layouts work correctly.
- All navigation and interactive elements function.

## What already exists

- **Public API (Phase 2):** `home`, `products` (search, category, brand, sort, pagination), `products/{slug}` (gallery, specs, review, pros/cons, offers without URLs, related products and articles), `categories`, `categories/{slug}`, `brands`, `articles` (search, type, category, tag), `articles/{slug}` (HTML content, embedded products, related), `collections`, `collections/{slug}`.
- **Frontend:** Next.js 16 with Cache Components, Tailwind tokens, fonts, and an API client (`src/lib/api/client.ts`). There are no public pages yet.
- **Not available:** a price column (so no price filter, as the brief allows), an affiliate redirect (Phase 5), a contact endpoint, a public settings endpoint, and a brand detail endpoint.

## Steps

The riskiest work goes first. Each step ends with its named check passing. Sizes: S ≈ 3–5 files, M ≈ 6–10.

### Part 1: Foundation

#### 1.1 Data layer and the "API unreachable" behaviour (S)

- **Acceptance criteria:**
  - Typed fetchers for every public endpoint, using `'use cache'` with `cacheLife('minutes')`.
  - Pages show a calm "temporarily unavailable" state instead of crashing when the API is down.
  - `next build` passes with **no** API reachable, which is the Netlify case.
- **Verification:**
  - `npm run build` with `NEXT_PUBLIC_API_URL` unset passes.
  - `tsc` and `eslint` pass.
- **Files:** `src/lib/api/*`, `src/types/api.ts`
- **Blocked by:** none

#### 1.2 Site shell (M)

- **Acceptance criteria:**
  - Header with wordmark and navigation (Explore, Collections, Blog, About), a search entry point, and a mobile menu.
  - Footer with category links, legal links and the affiliate disclosure.
  - Branded 404 and error pages.
- **Backend:** `GET /api/v1/settings`, a public subset only (site name, tagline, disclosures, social links), with tests.
- **Verification:**
  - Browser check at 375px and 1280px.
  - Keyboard-only pass through the navigation.
  - `php artisan test`.
- **Files:** `src/app/(site)/layout.tsx`, `src/components/site/*`, `backend/routes/api/v1/public.php`, `SettingsController`, test
- **Blocked by:** 1.1

### Part 2: Products

#### 2.1 Shared building blocks (S)

- **Acceptance criteria:**
  - A Cloudinary image component with responsive sizes and `f_auto`/`q_auto`.
  - `ProductCard`, `Rating`, `Breadcrumbs`, `Pagination`, skeletons and an empty state.
- **Verification:** component tests; `tsc`.
- **Files:** `src/components/ui/*`, `src/components/product/*`
- **Blocked by:** 1.1

#### 2.2 Explore page `/explore` (M)

- **Acceptance criteria:**
  - Search, category and brand filters, newest or popular sort, and pagination.
  - All state lives in the URL, so results are shareable.
  - Loading, empty and error states.
- **Verification:**
  - Browser check of each filter and its combinations.
  - The back button restores the previous state.
- **Files:** `src/app/(site)/explore/*`, `src/components/explore/*`
- **Blocked by:** 2.1

#### 2.3 Product page `/products/[slug]` (M)

- **Acceptance criteria:**
  - Gallery, brand, category, description, specifications, editorial review, pros and cons.
  - Related products and related articles.
  - Breadcrumbs.
  - An unknown slug shows a 404.
- **Verification:** browser check on 3 products (with gallery, without review, with no offers).
- **Files:** `src/app/(site)/products/[slug]/*`, `src/components/product/*`
- **Blocked by:** 2.1

#### 2.4 "View on Amazon" buttons (M)

- **Acceptance criteria:**
  - Each offer is a real, undisguised link to its Amazon URL, labelled with the merchant name ("Check on Amazon"; renamed from "View on Amazon" on 2026-12-08, see the decision log).
  - Links open in a new tab with `rel="sponsored noopener"`.
  - The Amazon Associates disclosure is shown next to the buttons.
  - No prices are shown.
  - Clicking also records an ORLUNE click (product, offer, the page it came from, time, host-only referrer; **no IP**) through `navigator.sendBeacon`. The link still works if JavaScript or tracking fails.
- **Backend:**
  - The public product response gains `offers[].url`. This reverses the Phase 2 "URLs hidden" rule, so that test is updated.
  - `POST /api/v1/affiliate-clicks` `{offer_id, source, article?, referrer?}`, form-encoded so the beacon needs no CORS preflight: checks the offer is active, records the click, and returns 204.
  - Rate limited per IP. Known bots are ignored.
  - Tests.
- **Verification:**
  - `php artisan test`.
  - In the browser, the link goes to the Amazon URL and exactly one `affiliate_clicks` row is created.
- **Files:** `backend/app/Http/Controllers/Api/V1/Public/AffiliateClickController.php`, a request, the route, `ProductResource` offers, tests, `src/components/product/buy-buttons.tsx`
- **Blocked by:** 2.3

**Checkpoint A:** browse → filter → product → buy works end to end on mobile and desktop.

### Part 3: Browsing by category, brand and collection

#### 3.1 Categories (S)

- **Acceptance criteria:** `/categories` index, and `/categories/[slug]` with the category's products, paginated.
- **Verification:** browser check; an unknown slug returns 404.
- **Blocked by:** 2.1

#### 3.2 Brands (S)

- **Acceptance criteria:** `/brands` index, and `/brands/[slug]` with the brand's products.
- **Backend:** `GET /api/v1/brands/{slug}` (only brands with visible products) and a test.
- **Verification:** `php artisan test`; browser check.
- **Blocked by:** 2.1

#### 3.3 Collections (S)

- **Acceptance criteria:** `/collections` index, and `/collections/[slug]` with cover, description, curated products and related collections.
- **Verification:** browser check.
- **Blocked by:** 2.1

### Part 4: Editorial

#### 4.1 Blog `/blog` (M)

- **Acceptance criteria:**
  - Type tabs (reviews, buying guides, and so on), search, a featured article, latest articles and pagination.
  - State lives in the URL.
- **Verification:** browser check of each filter.
- **Blocked by:** 2.1

#### 4.2 Article page `/blog/[slug]` (M)

- **Acceptance criteria:**
  - Title, author, date, cover image and reading time.
  - A table of contents built from the h2/h3 headings.
  - Comfortable reading typography.
  - Embedded product picks with editorial notes, and related articles.
  - Share links (Pinterest, Facebook, X, copy link; no tracking scripts).
  - A disclosure when the article has affiliate links.
- **Verification:**
  - Browser check.
  - Table-of-contents links jump to their sections.
  - The disclosure appears only when it applies.
- **Blocked by:** 2.1

**Checkpoint B.**

### Part 5: Homepage `/` (M)

- **Acceptance criteria:**
  - A hero section that sets the brand.
  - A featured article, collections, trending discoveries, latest articles and popular products.
  - No newsletter section, because no email service is configured (as the brief allows).
  - It must not feel like a crowded catalogue.
- **Verification:** browser check at 375px, 768px and 1280px.
- **Blocked by:** 2.1, 3.3, 4.1

### Part 6: Static pages and contact

#### 6.1 About and legal pages (M)

- **Acceptance criteria:** About, Privacy Policy, Terms and Conditions, Affiliate Disclosure (with the Amazon Associates line), and Cookies & Tracking. Operator: "ORLUNE", governed by the Philippines' Data Privacy Act of 2012.
- **Verification:** every footer link resolves; a read-through.
- **Blocked by:** 1.2

#### 6.2 Contact page `/contact` (M)

- **Acceptance criteria:**
  - Name, email, topic and message fields, validated in the browser and on the server.
  - Spam protection: a hidden honeypot field, a minimum fill time, and a rate limit.
  - No admin email address appears on the page.
- **Backend:**
  - A `contact_messages` migration and model.
  - `POST /api/v1/contact` (validation, honeypot, 5 per hour per IP).
  - Tests.
- **Verification:**
  - `php artisan test`.
  - Browser: a valid submission is stored; an invalid one shows field errors.
- **Blocked by:** 1.2

### Part 7: Verify and document (M)

- **Acceptance criteria:**
  - A full browser pass on mobile and desktop covering every page and every link.
  - The Phase 1 status panel is removed.
  - Docs updated: API reference, design system, README, and the Phase 4 report.
  - The Netlify build still passes.
- **Verification:**
  - `php artisan test`, the frontend tests, `tsc`, `eslint` and `npm run build`.
  - A link check across the site.
- **Blocked by:** everything above

## Decision log

| Decision | Chosen option | Why |
|---|---|---|
| Data fetching | Server Components; cached fetchers (`'use cache'` + `cacheLife('minutes')`); pages that read parameters render inside `<Suspense>` | Built into this Next version. Content changes show up within minutes. Phase 5 adds instant refresh when content is saved |
| Filter and search state | URL search parameters | Shareable, back-button friendly, works with server rendering |
| Images | Cloudinary URL transforms (`c_fill`, `w_`, `f_auto`, `q_auto`) through a small `next/image` loader | No extra service. Small thumbnails in grids, large images on product pages (brief §9) |
| Article HTML | Rendered as stored. Heading anchors added for the table of contents | Only the seeders write articles until the Phase 5 editor, which sanitises on save (Phase 2 note) |
| SEO in this phase | Unique title and description per page, plus canonical URLs | Sitemap, robots.txt, structured data and social images are Phase 6 |
| Price filter | Not built | There is no price data; the brief says to filter by price only when reliable prices exist |
| Newsletter | Not built | The brief makes it optional, and only when an email service exists |
| Buy buttons (Q1) | Direct Amazon link, plus an ORLUNE click recorded by beacon (no IP) | Products are Amazon Associates links. A transparent link is safest under Amazon's link rules. The beacon tells Phase 5 which pins and articles drive clicks. Matches the brief's `POST /affiliate-clicks` |
| Contact (Q2) | Saved to a `contact_messages` table, with honeypot, timing and rate-limit spam protection | No email service yet. An admin inbox comes in Phase 5 |
| Legal operator (Q3) | "ORLUNE", Philippines (Data Privacy Act of 2012). Plain-language drafts for the owner to review | Chosen by the owner |
| Frontend tests (Q4) | Vitest + React Testing Library (dev-only) | Approved. Browser end-to-end tests are Phase 6 |
| Frontend test dependencies | `vitest`, `@vitejs/plugin-react`, `jsdom`, Testing Library; `@types/node` raised from 20 to 22 | Vitest 5 needs Node 22+ types. Netlify runs Node 22 and Docker runs Node 24, so 22 is the oldest real runtime |
| API unreachable | Fetchers return `ok`, `not_found` or `unavailable` instead of throwing. Failures are cached for seconds only | The Netlify build has no API. The short cache lets pages recover on their own |
| Niche (2026-12-08) | One niche: **fashion and outfit styling**, for everyone. Blog-first: navigation is Journal, Shop the edit (`/explore`), Collections, About. Header search looks in the journal. Brands left the menu but their pages remain. Local sample data reseeded with styling categories (Clothing, Shoes, Bags, Jewelry, Accessories), products, articles, tags and collections | The owner's direction: a niche Pinterest styling blog. Product pages stay, so "View on Amazon" buttons and click counting keep working |
| Cookies on public writes | `affiliate-clicks` and `contact` run without Sanctum's stateful middleware, so visitors get no session or CSRF cookie. This replaced the earlier CSRF exemption | Sanctum gave every visitor who clicked a buy button a session cookie, and with database sessions, a `sessions` row per click. Tests assert no cookies are set |
| Unknown slugs | Show the branded 404 page. When the page is rendered on request, the status stays 200 and Next.js adds `noindex` | The page shell streams before the API answers, so the status is already sent (Next.js docs: "Calling `notFound()` after streaming has started"). Search engines still drop it. Prerendered slugs return a true 404 |
| Wordmark | Typeset ORLUNE wordmark (Cormorant, tracked) plus a matching favicon | The brief asks for a minimal wordmark with no symbols |
| Buy button reach (2026-12-08) | The store button appears earlier: on every product card in grids (homepage, explore, category, brand, collection, related), in a "Shop this post" strip at the top of each article, and in a sticky bar at the bottom of product pages on mobile. The label is "Check on {merchant}". Product cards gain `offer` (the primary usable link) | The user asked that readers see the store button sooner. Every button is still a direct, labelled link with `rel="sponsored"`, and each grid with buttons carries a short affiliate note |

## Not yet specified

- **Phase 5 overlap:** Phase 5 still owns excluding admin clicks, deeper bot filtering, and the analytics reports built on the clicks recorded here.
- **Amazon content rules (owner's responsibility, outside the code):** Amazon's agreement restricts copying Amazon's product photos, prices and customer reviews. Use your own or manufacturer images, ORLUNE's own ratings and words, and no prices.

## Always / Never

- **Always:**
  - Real API data.
  - Loading, empty and error states on every data view.
  - Keyboard-accessible.
  - Readable at 375px.
  - Lucide icons only.
  - The disclosure is shown next to buy buttons.
- **Never:**
  - Fake reviews, prices or ratings.
  - Placeholder affiliate URLs.
  - Prices or Amazon customer reviews.
  - Disguised or cloaked affiliate links (each buy button is the real Amazon URL).
  - Customer accounts.
  - Tracking scripts or third-party share widgets.
  - New services or paid tools.

## Progress

All steps done (2026-12-08). Full results: [phase-4-public.md](phase-4-public.md).

| Step | Status |
|---|---|
| 1.1 Data layer | Done. Builds with no API and with the real API; request tests |
| 1.2 Shell + settings | Done. Settings API tested. Checked at 390px and 1280px; skip link, navigation and the mobile menu work by keyboard |
| 2.1 Building blocks | Done. Component tests |
| 2.2 Explore | Done. Filters checked in server HTML and in the browser; the back button restores each earlier filter state |
| 2.3 Product page | Done. Checked in the browser at 390px and 1280px, including the mobile sticky buy bar |
| 2.4 Buy buttons | Done. Backend and component tests. A live click opened the store URL in a new tab and recorded one click with its source article |
| 3.1–3.3 Categories, brands, collections | Done. Checked in server HTML and the browser |
| 4.1–4.2 Blog, article | Done. Heading-anchor tests; "Shop this post" checked in the browser |
| 5 Homepage | Done. Checked in the browser at 390px and 1280px |
| 6.1 About + legal | Done. Drafts for the owner to review |
| 6.2 Contact | Done. Backend and form tests. A keyboard-only submission was saved; `contact_messages` is applied to production |
| 7 Verify + docs | Done. Link crawl: 101 pages, 0 broken. Focus rings on every focusable element (257) of 5 key pages. Tests, tsc, eslint and both builds pass. Report written |
