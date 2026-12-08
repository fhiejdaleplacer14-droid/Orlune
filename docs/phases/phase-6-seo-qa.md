# Phase 6 — SEO, Performance and Quality Assurance: Report

- **Status:** Complete 2026-12-08, not yet committed
- **Date:** 2026-12-08
- **Branch:** `main` (the owner works on `main` directly)
- **Plan and decision log:** [phase-6-plan.md](phase-6-plan.md)

## Summary

ORLUNE is ready for search engines and for sharing, but it isn't open to them yet:

- **Sitemap and robots.txt:** every public page is in `/sitemap.xml` with its last-change date, and `robots.txt` keeps crawlers out of the admin and the API.
- **Structured data:** search engines can read each product, article, collection and breadcrumb trail. ORLUNE's score is marked as an editor's review, so Google never mistakes it for customer ratings.
- **Share cards:** every page has one. Products and articles use their own photo; other pages use an ORLUNE card in the site's fonts and colours.
- **Indexing switch:** indexing stays switched off until launch, as the owner chose. One setting turns it on in Phase 7.

The quality pass found and fixed real problems:

- **Contrast:** grey and olive text was too faint for small print under WCAG.
- **Focus:** keyboard focus rings were thin and inconsistent.
- **Headings:** product grids had no heading above them for screen readers.
- **API bugs:** search text with broken characters crashed the API, and page numbers had no limit.

The admin routes now have a test that checks every one of them for sign-in and role, including any route added later. Both the site and the API send protective security headers. No dependency has a known vulnerability, and no secret reaches the browser.

## Acceptance Criteria

| Criterion (brief §12) | Result |
| --- | --- |
| Important pages are indexable | Met. 59 pages in the sitemap, each with a title, description, canonical link and share image. Indexing is switched off until launch by the owner's choice; `NEXT_PUBLIC_ALLOW_INDEXING=true` turns it on. |
| Metadata is unique and correct | Met. The crawl script finds no repeated titles or descriptions, and no canonical link that points elsewhere. |
| No broken internal links | Met. The crawl script found 0 broken links across 59 pages and 40 filter or page links. |
| No critical security vulnerabilities identified | Met. Both audits are clean, two input bugs are fixed and every admin route is covered by tests. See the security review below. |
| Core user journeys work on mobile and desktop | Met. See the journeys below. |

## What Was Built

### Search engines

- **`GET /api/v1/sitemap`**: the slug and last change of every public product, article, collection, category and brand. It uses the same visibility rules as the lists, so drafts never appear.
- **`/sitemap.xml`**: the 12 static pages, then all content pages. If the API is down, it falls back to the static pages.
- **`/robots.txt`**: blocks `/admin` and `/api` and points to the sitemap. While indexing is off, it blocks everything, and every page also says `noindex`.
- **Structured data (JSON-LD):**
  - `Product` with ORLUNE's score as a `Review`;
  - `Article`, plus `ItemList` for an article's picks;
  - `ItemList` for collections;
  - `BreadcrumbList` wherever there is a trail;
  - `WebSite` and `Organization` on the homepage.
  - The JSON is escaped, so article text can't break out of its script tag.
- **Share cards (Open Graph and X):** all public pages go through one helper (`src/lib/metadata.ts`), so the title, description, canonical link and share tags always match. Product, article, collection and category photos are cropped to 1200×630 by Cloudinary. The default card is made by `app/opengraph-image.tsx` at build time.
- **Descriptions:** when an item has no SEO description, the page now uses its excerpt or short description instead of falling back to the site-wide one.
- **Naming:** the Journal page's tab title now says "Journal", matching the menu.

### Quality

- **`frontend/scripts/crawl-check.mjs`:** crawls the site from `/` and reports:
  - broken links and "not found" pages;
  - missing titles, descriptions, canonical links or share images;
  - pages without exactly one main heading;
  - repeated titles and descriptions.

  It needs only Node. Run it with `node scripts/crawl-check.mjs http://localhost:3000`.
- **Contrast:** `muted` is now `#686863` (was `#777872`) and `olive` is `#656b58` (was `#777e68`). Both now pass WCAG AA for small text on every light background (4.6:1 or better); before, they measured 3.5–4.1:1.
- **Focus ring:** one 2 px olive ring for keyboard focus everywhere. Cards keep their own ring around the whole card.
- **Headings:** a hidden "Products" heading sits above product grids on category, brand, Explore and collection pages, so headings no longer jump from h1 to h3.
- **Admin:** form hints (placeholders) are now full strength instead of 70%.

### Security

- **Site headers:** `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options: DENY`, `Permissions-Policy`, and a basic CSP (`frame-ancestors`, `base-uri`, `form-action`, `object-src`). The `X-Powered-By` header is removed.
- **API headers:** `nosniff`, `DENY`, `no-referrer`, and `default-src 'none'` (`SecurityHeaders` middleware).
- **Malformed text:** text in the address or query that isn't valid UTF-8 now gets a `400` (`RejectMalformedText` middleware). Before, a search like `?q=%C3%28` crashed with a `500`.
- **Page cap:** page numbers are capped at 1000 on every public list. The site ignores higher ones, the same way it ignores invalid ones.
- **Session cookie:** it's HTTPS-only by default when `APP_ENV=production`.

## Verification

| Check | Result |
| --- | --- |
| Backend tests | 218 passed (991 assertions), up from 181 |
| Frontend tests | 84 passed (16 files), up from 65 |
| `tsc`, `eslint`, Pint | Clean |
| `next build` | Passes. The share card and sitemap are prerendered. |
| `composer audit`, `npm audit --omit=dev` | No advisories, 0 vulnerabilities |
| Crawl check (59 pages) | 0 problems |
| HTML accessibility check (59 pages) | 0 problems: `lang`, skip link and `#main`, alt text, button and link names, field labels, heading order, unique ids |

### Performance

Measured on the production build in Chrome, with the browser's own timing APIs (Lighthouse was not added):

| Page | Largest content shown | Layout shift | Long tasks |
| --- | --- | --- | --- |
| Homepage | 0.28 s (heading) | 0 | none |
| Article | 0.79 s (cover photo) | 0 | none |
| Product | 0.50 s (main photo) | 0 | none |
| Explore | 0.73 s (first product photo) | 0 | none |

All are well under the 2.5 s target. Images arrive in modern formats at the width each screen needs, and nothing above the fold is lazy-loaded. The homepage transfers about 245 KB in total.

These times are local, at desktop width. The Chrome window couldn't be made phone-sized, and a phone-sized popup runs in the background, so its timings weren't reliable. Real phone-network numbers should be taken with PageSpeed Insights once the site is live (Phase 7).

### Accessibility

- **Keyboard:** every link, button and field on the homepage, an article, Explore and Contact shows a visible focus ring, and all 24 Explore cards show their card ring. Nothing uses a positive `tabindex`.
- **Contrast:** all text colours now meet WCAG AA on every light background (worked out from the palette values).
- **Forms:** an empty contact form is stopped by the browser's required-field checks, and focus goes to the first empty field. After sending, focus moves to the thank-you message.

### Journeys at phone width (383 px usable) and desktop

- **Public pages:** home, article, product, Explore, Collections, a collection, Contact, About, Categories and Brands. None scrolls sideways once fully loaded, and there are no console errors.
- **Contact form:** sent at phone width. The message was stored and the thank-you message appeared.
- **Store link:**
  - Clicking "Check on …" records one click, by beacon.
  - The link is `rel="sponsored noopener"`, opens in a new tab and says so to screen readers.
  - It is 48 px tall.
- **Admin at phone width:** dashboard, articles, products, analytics, settings and messages all fit. In the article editor, the toolbar wraps to two rows.
- **Publishing:** an article was published at phone width. Within seconds it appeared on its page, in the Journal and in the sitemap. It was then set back to draft, and disappeared again.

### Security review

| Area | Finding |
| --- | --- |
| Admin access | A new test walks every admin route: signed out gets 401 on all of them, every route except sign-in, sign-out and "me" sits behind exactly one role gate, and an editor gets 403 on every admin-only route (213 assertions). |
| Mass assignment | Every model lists its fillable fields, and admin controllers save only validated input. The user's role is not fillable. |
| Article HTML | It is cleaned on save (scripts, styles, event handlers and `javascript:` links removed; only Cloudinary images kept). This was already covered by tests. |
| Uploads | Images go straight to Cloudinary with a signature, and the API only registers IDs inside the ORLUNE folder. |
| CORS and cookies | CORS allows only `FRONTEND_URL`, with credentials. The session cookie is HttpOnly and SameSite=Lax, and now HTTPS-only by default in production. |
| Rate limits | Public reads 120/min, clicks 30/min, page views 120/min, contact 5/hour, sign-in 5/min per account and address, admin 300/min. |
| Errors | API errors are JSON. A 404 never names a model. A 500 says only "Server Error" when `APP_DEBUG=false`. |
| Secrets | `.env` files are git-ignored. `REVALIDATE_SECRET` is found in 0 browser files, and no secret-like names appear in the browser bundle. The revalidate route compares secrets in constant time. |
| Dependencies | `composer audit` and `npm audit` are clean. |
| Bad input | 28 hostile inputs were tested on the public API. Two fixes came out of it: a 400 for malformed text, and the page cap. |

## Known Limitations

- **Indexing is off** until `NEXT_PUBLIC_ALLOW_INDEXING=true` is set at launch (Phase 7). Set `NEXT_PUBLIC_SITE_URL` to the real domain at the same time.
- **HSTS** is not sent yet. Add it in Phase 7, once the site is on its own domain with HTTPS.
- **The CSP has no script rules.** A strict script policy needs a nonce per request, which would switch off the cached pages. This was chosen in the plan.
- **Phone-network timings** were not measured. Run PageSpeed Insights on the live site.
- **Production settings:** in Phase 7, the production backend must have `APP_DEBUG=false` and `APP_ENV=production`. With `APP_ENV=production`, the session cookie is then HTTPS-only by default.
- **Share card fonts:** the default share card downloads its two fonts from Google Fonts when the site is built. If that fails, the card still builds, in a plain font.
