# ORLUNE — API Reference

Base URL (local): `http://localhost:8000/api/v1`

All endpoints are versioned under `/api/v1`. Breaking changes require a new version prefix.

## Response Conventions

**Single resource**

```json
{ "data": { }, "related": { } }
```

`related` appears only on detail endpoints that return related content.

**Paginated list**

```json
{
  "data": [ ],
  "links": { "first": "…", "last": "…", "prev": null, "next": "…" },
  "meta": { "current_page": 1, "per_page": 24, "total": 57, "last_page": 3, "from": 1, "to": 24 }
}
```

**Error**

```json
{ "message": "The per page field must not be greater than 48.", "errors": { "per_page": ["…"] } }
```

- `errors` appears only for validation failures (HTTP 422).
- 404s are always `{"message": "Not found."}`. Model names and routes are never revealed.
- All `/api/*` routes return JSON, never HTML. With `APP_DEBUG=false` (production), 500s return only `{"message": "Server Error"}`.

- Text in the address or query that isn't valid UTF-8 gets `400` `{"message": "Bad request."}` before any route runs (Phase 6).
- Every API response carries `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer` and `Content-Security-Policy: default-src 'none'; frame-ancestors 'none'` (Phase 6).

**Status codes:** `200` OK · `201` Created · `204` No Content · `400` Bad request · `401` Unauthenticated · `403` Forbidden · `404` Not Found · `422` Validation failed · `429` Rate limited · `500` Server error · `503` Degraded.

**Dates** are ISO-8601 with offset (`2026-12-07T10:00:00+00:00`).

**Images** are returned as a media object. `public_id` lets the frontend build Cloudinary transformation URLs (thumbnails, responsive sizes):

```json
{ "public_id": "orlune/products/abc", "url": "https://res.cloudinary.com/…", "alt": "…", "width": 1200, "height": 1500 }
```

## Visibility Rules (enforced server-side)

| Content | Publicly visible when |
|---|---|
| Product, Collection | `status = published` and `published_at <= now` |
| Article | `status` is `published` or `scheduled`, and `published_at <= now` (scheduled articles go live automatically) |
| Category | `status = active` |
| Brand | has at least one visible product |
| Products inside articles, collections, related lists | only visible products are included |
| Affiliate offers | only active links whose program and merchant are also active |

Counts (`products_count`) only count visible products.

## Public Endpoints

All public endpoints except `/health` are rate limited to **120 requests/minute per IP** (`X-RateLimit-*` headers).

### System

| Method | Path | Description |
|---|---|---|
| GET | `/health` | API + database status. `200` ok, `503` degraded. No connection details exposed. |

### Home

`GET /home` returns everything the homepage needs in one request:

| Key | Content |
|---|---|
| `latest_articles` | 4 article cards: the featured article from Settings first (if chosen and live), then the newest |
| `collections` | 4 collections: those chosen in Settings, in that order, topped up with the newest; with `products_count` |
| `trending_products` | 8 product cards, most outbound clicks in the last 30 days |
| `latest_products` | 8 newest product cards |
| `top_rated_products` | 8 rated product cards, highest ORLUNE rating first |

### Products

`GET /products`

| Param | Rules | Notes |
|---|---|---|
| `q` | string ≤ 100 | Full-text search (name > short description > description). Ranked by relevance unless `sort` is given. |
| `category` | slug | |
| `brand` | slug | |
| `sort` | `newest` \| `popular` \| `top_rated` | Default `newest`. `popular` = most outbound clicks in the last 30 days ("editorial popularity"). `top_rated` = highest ORLUNE rating first, unrated last. |
| `per_page` | 1–48 | Default 24 |
| `page` | 1–1000 | |

Product card: `name, slug, short_description, rating, category{name,slug}, brand{name,slug}, image, offer, published_at`.

`offer`: `{id, merchant, url}` for the product's primary usable affiliate link (the first by `is_primary`, then id), or `null` when none is usable. The site uses it for the "Check on {merchant}" button on cards.

`GET /products/{slug}` returns the card fields plus `description, editorial_review, specifications[{label,value}], pros[], cons[], images[], offers[], seo{title,description}`, and `related.products` (4, same category) and `related.articles` (3 that feature the product).

`offers[]`: `{id, merchant, url, is_primary, disclosure}`. `url` is the real affiliate destination. The site links to it directly (a transparent link, as Amazon's link rules expect) and counts the click separately with `POST /affiliate-clicks`. This replaced the Phase 2 plan of hiding URLs behind a redirect (Phase 4 decision log).

### Categories & Brands

| Method | Path | Description |
|---|---|---|
| GET | `/categories` | Active categories, alphabetical, with `image`, `products_count`, `seo` |
| GET | `/categories/{slug}` | One active category |
| GET | `/brands` | Brands with visible products, with `logo`, `products_count` |
| GET | `/brands/{slug}` | One brand with visible products (`404` if it has none) |

### Settings

`GET /settings` returns the public subset of site settings only: `site_name`, `tagline`, `contact_email`, `default_seo{title,description}`, `affiliate_disclosure`, `amazon_associates_disclosure`, `social_links` (always an object). A missing setting is `null`, never absent.

### Articles

`GET /articles`

| Param | Rules |
|---|---|
| `q` | string ≤ 100, full-text search (title > excerpt > content) |
| `type` | `review` \| `buying_guide` \| `comparison` \| `recommendation` \| `lifestyle` \| `tutorial` |
| `category` | slug |
| `tag` | slug |
| `per_page` | 1–48, default 12 |
| `page` | 1–1000 |

Article card: `title, slug, excerpt, type, cover, reading_time_minutes, author{name}, category, published_at`.

`GET /articles/{slug}` returns the card fields plus `content` (HTML), `tags[]`, `products[]` (product cards plus an editorial `note`, in editor-defined order), `has_affiliate_links` (show a disclosure when true) and `seo`, and `related.articles` (3, same type).

### Collections

| Method | Path | Description |
|---|---|---|
| GET | `/collections` | Paginated (`per_page` 1–48, default 12, `page` 1–1000), newest first, with `products_count` |
| GET | `/collections/{slug}` | Collection with `products[]` in curated order, plus `related.collections` (3) |

### Sitemap

`GET /sitemap` lists every public page's `slug` and `updated_at`, grouped as `products`, `articles`, `collections`, `categories` and `brands`. It uses the same visibility rules as the lists above, sorted by slug. The site builds `/sitemap.xml` from it (Phase 6).

```json
{ "data": { "products": [{ "slug": "linen-shirt", "updated_at": "2026-12-01T10:00:00+00:00" }], "articles": [], "collections": [], "categories": [], "brands": [] } }
```

### Public writes

The only three public writes. All are anonymous and store no IP address. They run **without** Sanctum's stateful middleware, so they need no CSRF token and set no cookies.

`POST /affiliate-clicks` counts a click on a buy button. The site sends it with `navigator.sendBeacon` as form data, which needs no CORS preflight.

| Field | Rules |
|---|---|
| `offer_id` | required, an offer visitors can see (otherwise `404`) |
| `source` | `product` \| `article` \| `collection` \| `home` \| `explore` \| `category` \| `brand` |
| `article` | optional article slug; linked only if that article is published |
| `referrer` | optional URL ≤ 2048; only its host is stored |

Returns `204`. Requests from known crawlers (by user agent) also get `204` but are not counted. Rate limit: 30/minute per IP.

`POST /page-views` counts one page view (Phase 5). The site sends it with `navigator.sendBeacon` as form data, and skips it in browsers that have signed in to the admin.

| Field | Rules |
|---|---|
| `type` | `home` \| `explore` \| `blog` \| `collections` \| `categories` \| `brands` \| `page`, or a detail type: `product` \| `article` \| `collection` \| `category` \| `brand` |
| `slug` | required for detail types; the item must be visible to the public, otherwise nothing is stored |
| `referrer` | optional URL ≤ 2048, sent for the first page of a tab only; only its host is stored |

Returns `204`. Views are stored as daily totals per page and referring host (`page_view_days`), with the day in the reporting time zone (`REPORTING_TIMEZONE`, default Asia/Manila). Crawlers are not counted. Rate limit: 120/minute per IP.

`POST /contact` stores a contact-form message for the admin inbox.

| Field | Rules |
|---|---|
| `name` | required, ≤ 100 |
| `email` | required, valid email, ≤ 254 |
| `topic` | `general` \| `product_suggestion` \| `correction` \| `partnership` |
| `message` | 10–5000 characters |
| `website` | spam trap; must be empty |
| `started_at` | required, when the form was opened (ms since epoch) |

Returns `204`, or `422` with field errors. A filled spam trap or a form sent less than 3 seconds after opening also gets `204` but is not stored. Rate limit: 5/hour per IP (`429`).

## Admin Endpoints

All under `/api/v1/admin`. Added in Phases 3 and 5.

### Authentication

The admin uses **Sanctum SPA cookie authentication** ([ADR-0001](decisions/ADR-0001-foundation-choices.md)): a Laravel session cookie plus CSRF protection. There are no API tokens, and bearer tokens are ignored.

1. `GET /sanctum/csrf-cookie` (at the API origin, not under `/api/v1`) sets the `XSRF-TOKEN` cookie.
2. Every write sends that cookie's value back in the `X-XSRF-TOKEN` header, with `credentials: "include"`.
3. `POST /admin/login` starts the session. The browser's origin must be listed in `SANCTUM_STATEFUL_DOMAINS` (local: `localhost:3000`). Requests from other origins get no session, and login returns 403.

A `419` means the CSRF token expired: fetch the cookie again and retry once. The frontend client (`frontend/src/lib/admin/client.ts`) does this automatically.

| Method | Path | Description |
|---|---|---|
| POST | `/login` | `{ email, password }` → `{ data: user }`. Wrong credentials → 422 on `email`. Limited to 5 attempts per minute per email + IP. |
| POST | `/logout` | Ends the session → 204 |
| GET | `/me` | `{ data: { id, name, email, role } }` |

### Authorization

Every endpoint except `/login` needs a session (otherwise 401) and is limited to 300 requests per minute per user.

| Role | Can use |
|---|---|
| `admin` | everything |
| `editor` | dashboard, analytics, articles, collections, tags, categories, brands, products, media |

Merchants, affiliate programs and affiliate links are admin-only (`manage-affiliates` gate), and so are settings and the contact inbox (`manage-site` gate), so an editor gets 403. Catalog, content and analytics endpoints use the `manage-catalog` gate.

### Lists

Every index endpoint is paginated like the public API and accepts `q` (search; `%` and `_` match literally), `per_page` (1–100, default 25) and `page`. Products also accept `status`, `category_id` and `brand_id`; articles accept `status`, `type`, `category_id` and `tag_id`; collections accept `status`; contact messages accept `unread=1`.

### Endpoints

| Method | Path | Role | Notes |
|---|---|---|---|
| GET | `/dashboard` | editor | Totals (published products, articles, categories, affiliate clicks, page views in 30 days, unread messages), most-clicked products (30 days), latest published articles, `recent_activity` (last 10 admin changes) |
| GET | `/analytics` | editor | `from`, `to` (Y-m-d, up to 366 days, default the last 30): totals, `daily` views and clicks, top viewed and clicked products, articles, referring sources |
| GET, POST | `/articles` | editor | |
| GET, PUT, DELETE | `/articles/{id}` | editor | Delete → 409 when it has click history (archive it instead) |
| GET | `/articles/{id}/preview` | editor | The article in the public shape, whatever its status |
| GET, POST | `/collections` | editor | |
| GET, PUT, DELETE | `/collections/{id}` | editor | |
| GET, POST | `/tags` | editor | With `articles_count` |
| GET, PUT, DELETE | `/tags/{id}` | editor | |
| GET, PUT | `/settings` | admin | All site settings; an empty optional value restores its default |
| GET | `/contact-messages` | admin | Newest first, with `unread_count` |
| GET, PUT, DELETE | `/contact-messages/{id}` | admin | `GET` marks it read; `PUT {read: bool}` marks it read or unread |
| GET, POST | `/categories` | editor | |
| GET, PUT, DELETE | `/categories/{id}` | editor | Delete → 409 while products or articles use it |
| GET, POST | `/brands` | editor | |
| GET, PUT, DELETE | `/brands/{id}` | editor | Delete → 409 while products use it |
| GET, POST | `/products` | editor | |
| GET, PUT, DELETE | `/products/{id}` | editor | Delete → 409 when it has click history or appears in an article or collection (archive it instead) |
| POST | `/media/signature` | editor | Signed parameters for a direct browser upload to Cloudinary |
| GET, POST | `/media` | editor | `POST` registers an uploaded image by `public_id` (see below) |
| GET, PUT, DELETE | `/media/{id}` | editor | `PUT` changes `alt_text` only. Delete → 409 while the image is used anywhere |
| GET, POST | `/merchants` | admin | |
| GET, PUT, DELETE | `/merchants/{id}` | admin | Delete → 409 while it has programs |
| GET, POST | `/affiliate-programs` | admin | |
| GET, PUT, DELETE | `/affiliate-programs/{id}` | admin | Delete → 409 while it has links |
| GET, POST | `/products/{id}/affiliate-links` | admin | Primary link listed first |
| GET, PUT, DELETE | `/affiliate-links/{id}` | admin | Delete → 409 when it has clicks (set it inactive instead) |

Slugs are optional on create. When missing, one is generated from the name. Slugs must be unique, lowercase and hyphenated.

`409 Conflict` responses carry a readable `message` saying what to do instead, e.g. `{"message": "Reassign this brand's 3 product(s) first."}`.

### Products

- `PUT /products/{id}` replaces the gallery only when `images` is present.
- `images` is an ordered list of `{ media_id, alt_text }` (max 20, no duplicates). The first image is the cover.
- `specifications` is a list of `{ label, value }` (max 30). `pros` and `cons` are lists of strings (max 10 each).
- `rating` is a whole number from 1 to 10.
- Saving with `status: "published"` and no `published_at` publishes it now; a future `published_at` schedules it.
- Responses include `is_live`.

### Articles

- `content` is HTML from the admin editor, at most 200,000 characters. It is cleaned on save (Symfony HTML Sanitizer): only paragraphs, h2–h4, bold, italic, underline, strike, lists, quotes, rules, links (https, http, mailto or site-relative; `rel="noopener"` is added) and images from `res.cloudinary.com` are kept.
- `status` is `draft`, `scheduled`, `published` or `archived`. Published with no date publishes now; published with a future date becomes scheduled; scheduled needs a future date.
- `tags` is a list of names (max 20); unknown names create tags. `products` is an ordered list of `{ product_id, note }` (max 30); `note` is the badge shown on the site, e.g. "Best overall".

### Collections

`products` is an ordered list of product ids (max 100). `published_at` is set the first time a collection is published.

### Activity log and site refresh

Saving any content (products, articles, collections, tags, categories, brands, media, affiliate records and settings) logs an admin activity (`admin_activities`, shown on the dashboard) and asks the website to refresh its cached pages: the API posts `{ tags }` to `FRONTEND_REVALIDATE_URL` with the `X-Revalidate-Secret` header (`REVALIDATE_SECRET`, the same value on both sides). If that call fails, the save still succeeds and pages update within minutes.

### Affiliate links

- `destination_url` must be a valid `https://` URL (max 2048 characters) with no username or password. The database enforces https as well.
- Setting `is_primary: true` demotes the product's current primary link in the same transaction.
- Inactive links are kept for reporting but never shown to visitors.

### Image uploads (Cloudinary)

Images go straight from the browser to Cloudinary. The API never receives the file.

1. `POST /media/signature` → `{ upload_url, api_key, timestamp, signature, folder, allowed_formats, max_bytes }`. The signature covers `allowed_formats`, `folder` and `timestamp`, so uploads can only land in the ORLUNE folder as JPG, PNG, WebP or AVIF.
2. The browser posts the file and those fields to `upload_url`.
3. `POST /media` with `{ public_id, alt_text? }`. The API looks the asset up through Cloudinary's Admin API and trusts only what Cloudinary reports (format, size, dimensions). Anything over 10 MB or in another format is deleted from Cloudinary and refused with 422. Registering the same `public_id` twice returns the existing record.

If the `CLOUDINARY_*` keys are missing, the upload endpoints return 503 "Image uploads are not set up yet". Deleting media also deletes it from Cloudinary. If Cloudinary fails, the record is kept and the API returns 502.
