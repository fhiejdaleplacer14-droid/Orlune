# Phase 4 — Public Website: Report

- **Status:** Complete 2026-12-08, awaiting merge to `main`
- **Date:** 2026-12-08
- **Branch:** `phase/4-public`
- **Plan and decision log:** [phase-4-plan.md](phase-4-plan.md)

## Summary

The Phase 1 status page is replaced by the real ORLUNE website: a fashion and outfit-styling journal with a shop alongside it. Every page reads its content from the Laravel public API and works without login, on phones and desktops. Readers can browse the journal, open products, and go straight to the store with a "Check on {store}" button. Each click is counted for ORLUNE without storing an IP address. Visitors can send a message through the contact form, which is saved to the database.

The site keeps working when the API is down: pages show a calm "temporarily unavailable" message instead of crashing, and the Netlify build passes with no API at all.

## Acceptance Criteria

- [x] **Public pages work without login.** No page or public API call needs a session, and the public writes set no cookies.
- [x] **Product information comes from the backend.** Every page uses the cached fetchers in `src/lib/api/public.ts`. Nothing is hard-coded.
- [x] **No placeholder content remains.** The Phase 1 status page and its health widget are gone. The local sample data is clearly sample data (see [Known Limitations](#known-limitations)).
- [x] **Mobile layouts work correctly.** Checked at 390px and 1280px: homepage, Journal, articles, Shop the edit, product pages (with a sticky buy bar) and the contact form.
- [x] **All navigation and interactive elements function.** A link crawl found 0 broken links across 101 pages. Every focusable element on the main pages shows a focus ring, and the contact form, filters and mobile menu work by keyboard alone.

## What Was Built

### Pages

| Page | Route | Highlights |
|---|---|---|
| Homepage | `/` | Blog-first: featured story, latest stories, collections ("Edits to wear together"), popular pieces with store buttons, category strip |
| Journal | `/blog`, `/blog/[slug]` | Type chips, category and tag filters, search, pagination. Articles have a "Shop this post" strip near the top, a table of contents, share links and related stories |
| Shop the edit | `/explore` | Search, category, brand and sort (newest, popular), pagination. All state is in the URL, so results are shareable and the back button works |
| Product | `/products/[slug]` | Gallery, ORLUNE rating and review, pros and cons, specifications, store buttons with disclosures, a sticky buy bar on mobile, related pieces and the articles that feature it |
| Categories, brands, collections | `/categories`, `/brands`, `/collections` and their `[slug]` pages | Listing pages with product grids and store buttons |
| About, contact | `/about`, `/contact` | Contact form with honeypot, timing check and rate limit |
| Legal | `/privacy`, `/terms`, `/affiliate-disclosure`, `/cookies` | Plain-language drafts for the owner to review (Philippines, Data Privacy Act of 2012) |
| Errors | 404 and error pages | Branded, with a way back to the journal |

### Buy buttons and click counting

- Every store button is a real, undisguised link to the store's URL, opened in a new tab with `rel="sponsored noopener"` and labelled "Check on {store}".
- Buttons appear on product cards, at the top of articles, on product pages and, on phones, in a bar fixed to the bottom of product pages. Each list with buttons carries a short affiliate note, and the Amazon disclosure appears wherever an Amazon offer is shown.
- A click sends `POST /api/v1/affiliate-clicks` through `navigator.sendBeacon`: the offer, the page type, the article it came from (if any), and the referrer's host only. No IP is stored. The link still works if the beacon fails.

### Backend additions

- `GET /api/v1/settings`: a public subset of site settings.
- `GET /api/v1/brands/{slug}`.
- `POST /api/v1/affiliate-clicks` (30 per minute) and `POST /api/v1/contact` (5 per hour). Both run without Sanctum's stateful middleware, so visitors get no session or CSRF cookie.
- Product cards include `offer`, the primary usable link. Product pages include each offer's real `url`. This reverses Phase 2's hidden-URL rule; see the decision log.
- A new `contact_messages` table, with the `ContactMessage` model, factory and `ContactTopic` enum.

Full reference: [03-api-reference.md](../03-api-reference.md).

## Files Created or Modified

**Backend**

- Controllers in `app/Http/Controllers/Api/V1/Public/`: `SettingsController`, `AffiliateClickController`, `ContactController` (new); `BrandController`, `ProductController` (updated).
- Requests in `app/Http/Requests/Public/`: `RecordAffiliateClickRequest`, `ContactMessageRequest`.
- `app/Enums/ContactTopic.php`, `app/Models/ContactMessage.php`, `database/factories/ContactMessageFactory.php`.
- `app/Models/Product.php`: the `usableAffiliateLinks()` relation, added to `CARD_RELATIONS`.
- `app/Http/Resources/Public/ProductCardResource.php` and `ProductResource.php`: offers with URLs.
- `app/Providers/AppServiceProvider.php`: `affiliate-clicks` and `contact` rate limiters.
- `routes/api/v1/public.php`.
- Migration `2026_12_07_140656_create_contact_messages_table`.
- `database/seeders/DevelopmentSeeder.php` and `ProductFactory.php`: fashion and styling sample data.

**Frontend**

- `src/app/(site)/`: 19 route files (layout, error page and every page above). `src/app/not-found.tsx` and `src/app/icon.svg` are new. The old `page.tsx` and `favicon.ico` were removed.
- `src/lib/api/`: `request.ts` and `public.ts` (typed, cached fetchers). The Phase 1 `system.ts` was removed.
- `src/lib/`: `search-params.ts`, `cloudinary.ts`, `format.ts`, `article-html.ts`.
- `src/components/`: `site/` (header, footer, mobile menu, search, page shells), `ui/` (image, rating, breadcrumbs, pagination, skeletons, empty state), `product/`, `article/`, `collection/`, `explore/` and `contact/`.
- `src/types/public.ts`, `src/config/site.ts`, `globals.css`, `layout.tsx`.
- `vitest.config.mts`, `vitest.setup.ts`, and `package.json` (dev-only test dependencies; `@types/node` raised to 22).

**Docs**

- `03-api-reference.md`: settings, brand detail, offers with URLs, card `offer`, public writes.
- `04-design-system.md`: wordmark, favicon and public site patterns.
- `README.md`: status, public site, test command.
- `phase-4-plan.md` and this report.

## Tests

**Backend:** `php artisan test` gives **133 passed**. New or extended public suites:

| Suite | Covers |
|---|---|
| `Public/AffiliateClickTest` (6) | Click recorded without personal data; linked to an article only when it's published; offers visitors can't see aren't recorded; crawler clicks accepted but not counted; a known source is required; no CSRF token needed and no cookies set |
| `Public/ContactMessageTest` (6) | Message saved without the spam-trap fields; honeypot and too-fast submissions accepted quietly but not saved; invalid fields rejected; 5 messages an hour; no CSRF token needed and no cookies set |
| `Public/SettingsApiTest` (2) | Only public settings are returned; missing ones come back as null |
| `Public/ContentApiTest` (10) | Adds the brand page: counts published products only and hides brands with only drafts |
| `Public/ProductApiTest` (9) | Offers carry real URLs and exclude inactive links and programs; cards carry the primary usable offer |

**Frontend:** `npm test` gives **42 passed** in 10 files: API request handling, query strings, Cloudinary URLs, search parameters, pagination, heading anchors, product card, buy buttons, contact form and mobile menu.

**Also checked:**

- `tsc --noEmit` and `eslint src` are clean. `npm run build` passes both with no API reachable (the Netlify case) and with the real API.
- **Link crawl:** 101 pages, 0 broken links.
- **Browser pass in Chrome against the dev stack:**
  - Homepage, Journal, an article, Shop the edit, a product page and a collection, at 390px and 1280px.
  - A live store click opened the real URL in a new tab and recorded one click with its source article and no referrer.
  - Shop the edit: a category and then a sort were chosen; the back button restored each earlier state.
- **Keyboard pass:**
  - The skip link appears on the first Tab and jumps to the content.
  - Every focusable element on the homepage, Shop the edit, a product page, an article and the Journal (257 in total) shows a visible focus ring.
  - The contact form was filled in and sent with the keyboard alone. An empty send is blocked, a full send shows the thank-you message and moves focus to it, and the message was saved.
  - The mobile menu opens with Enter, Tab moves through it, and Esc closes it and returns focus to the menu button.

## Fixed along the way

- **Visitors got session cookies from public writes.** Sanctum's stateful middleware gave anyone who clicked a store button a session cookie and, with database sessions, a `sessions` row per click. The two public write routes now skip that middleware, and tests assert no cookies are set.
- **Focus was lost after closing the mobile menu with Esc.** Focus fell back to the page body. It now returns to the menu button, with a regression test.
- **`usePathname()` outside Suspense** on dynamic routes broke the build. Navigation links now render inside their own Suspense boundary.

## Production database

- Migration `140656` (`contact_messages`) is applied to Supabase (2026-12-08, with the owner's approval). The new table has row-level security on and no grants for Supabase's public API roles, like every other table.
- **No API is hosted yet**, so the Netlify site shows the "temporarily unavailable" state until Phase 7 sets `NEXT_PUBLIC_API_URL`.

## Known Limitations

- **Sample content.** The local data is generated: placeholder text, one stock flower photo and a store called "Example Marketplace". Real articles, photos and Amazon links are entered through the admin.
- **Legal pages are drafts** for the owner to review before launch.
- **Unknown slugs return status 200 with `noindex`** when rendered on request, because the page starts streaming before the API answers. Search engines still drop them. Prerendered pages return a true 404. See the decision log.
- **Content changes appear within minutes**, not instantly. Phase 5 adds refresh on save.
- **No admin screens yet** for articles, collections, tags, settings or contact messages. That's Phase 5, along with excluding admin clicks from the counts.
- **No sitemap, robots.txt, structured data or social images.** That's Phase 6, along with browser end-to-end tests.
- **Products without an offer or a review** are covered by tests only, because every sample product has both.

## How to Run

```bash
docker compose up -d
docker compose exec backend php artisan migrate --seed   # prints a one-time local admin password
# open http://localhost:3000
docker compose exec backend php artisan test
cd frontend && npm test
```

After editing frontend files on Windows, run `docker compose restart frontend`.
