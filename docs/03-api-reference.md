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

**Status codes:** `200` OK · `201` Created · `204` No Content · `401` Unauthenticated · `403` Forbidden · `404` Not Found · `422` Validation failed · `429` Rate limited · `500` Server error · `503` Degraded.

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
| `latest_articles` | 4 newest article cards |
| `collections` | 4 newest collections with `products_count` |
| `trending_products` | 8 product cards, most outbound clicks in the last 30 days |
| `latest_products` | 8 newest product cards |

### Products

`GET /products`

| Param | Rules | Notes |
|---|---|---|
| `q` | string ≤ 100 | Full-text search (name > short description > description). Ranked by relevance unless `sort` is given. |
| `category` | slug | |
| `brand` | slug | |
| `sort` | `newest` \| `popular` | Default `newest`. `popular` = most outbound clicks in the last 30 days ("editorial popularity"). |
| `per_page` | 1–48 | Default 24 |
| `page` | ≥ 1 | |

Product card: `name, slug, short_description, rating, category{name,slug}, brand{name,slug}, image, published_at`.

`GET /products/{slug}` returns the card fields plus `description, editorial_review, specifications[{label,value}], pros[], cons[], images[], offers[], seo{title,description}`, and `related.products` (4, same category) and `related.articles` (3 that feature the product).

`offers[]`: `{id, merchant, is_primary, disclosure}`. **Destination URLs are deliberately not included.** The outbound-click endpoint (Phase 5) records the click and returns the URL, so tracking can't be bypassed and links stay manageable server-side.

### Categories & Brands

| Method | Path | Description |
|---|---|---|
| GET | `/categories` | Active categories, alphabetical, with `image`, `products_count`, `seo` |
| GET | `/categories/{slug}` | One active category |
| GET | `/brands` | Brands with visible products, with `logo`, `products_count` |

### Articles

`GET /articles`

| Param | Rules |
|---|---|
| `q` | string ≤ 100, full-text search (title > excerpt > content) |
| `type` | `review` \| `buying_guide` \| `comparison` \| `recommendation` \| `lifestyle` \| `tutorial` |
| `category` | slug |
| `tag` | slug |
| `per_page` | 1–48, default 12 |

Article card: `title, slug, excerpt, type, cover, reading_time_minutes, author{name}, category, published_at`.

`GET /articles/{slug}` returns the card fields plus `content` (HTML), `tags[]`, `products[]` (product cards plus an editorial `note`, in editor-defined order), `has_affiliate_links` (show a disclosure when true) and `seo`, and `related.articles` (3, same type).

### Collections

| Method | Path | Description |
|---|---|---|
| GET | `/collections` | Paginated (`per_page` 1–48, default 12), newest first, with `products_count` |
| GET | `/collections/{slug}` | Collection with `products[]` in curated order, plus `related.collections` (3) |

## Admin Endpoints

Added in Phase 3 (authentication) and Phase 5 (content and analytics).
