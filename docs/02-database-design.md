# ORLUNE — Database Design (Phase 2)

> Status: **APPROVED 2026-12-07** (all five decisions in §5 accepted).
> Changes from the brief's suggested tables are marked **[changed]** or **[added]** with the reason.

## 1. Conventions

| Topic | Rule |
|---|---|
| Primary keys | `bigint` identity (`$table->id()`). Public URLs use slugs; admin API uses ids. |
| Slugs | Lowercase, `a-z0-9-`, unique per table. Generated from the name, editable. |
| Status columns | `varchar` + PostgreSQL `CHECK` constraint, mapped to PHP enums (`ContentStatus`, etc.). |
| Timestamps | `created_at` / `updated_at` as `timestamptz` on every entity table. |
| Foreign keys | Every FK has an index (PostgreSQL does not index FKs automatically). |
| Deletion | Content is **archived**, not hard-deleted, once it is referenced. Delete rules per table below. |
| JSONB | Only for genuinely variable shapes: specifications, pros/cons, tracking config, settings. |
| Money/price | **None stored** (see §5, decision 3). |
| Text search | PostgreSQL full-text search: generated `tsvector` column + GIN index on products and articles. |
| Visibility | "Public" means `status = 'published' AND published_at <= now()`. One Eloquent scope (`published()`) used by every public query. |

## 2. Entity Relationship Overview

```mermaid
erDiagram
    users ||--o{ articles : writes
    categories ||--o{ products : groups
    categories ||--o{ articles : "topic (optional)"
    brands ||--o{ products : makes
    merchants ||--o{ affiliate_programs : runs
    affiliate_programs ||--o{ affiliate_links : "used by"
    products ||--o{ affiliate_links : "sold via"
    products ||--o{ product_images : has
    media ||--o{ product_images : "is"
    products ||--o{ article_products : "featured in"
    articles ||--o{ article_products : recommends
    articles ||--o{ article_tags : ""
    tags ||--o{ article_tags : ""
    collections ||--o{ collection_products : contains
    products ||--o{ collection_products : "listed in"
    affiliate_links ||--o{ affiliate_clicks : records
    products ||--o{ affiliate_clicks : ""
    articles ||--o{ affiliate_clicks : "came from (optional)"
```

## 3. Tables

### users *(Laravel default, extended)*
| Column | Type | Notes |
|---|---|---|
| id | bigint PK | |
| name | varchar(255) | |
| email | varchar(255) | unique |
| password | varchar | bcrypt hash, never plaintext |
| role | varchar(20) | `admin` \| `editor`. CHECK. Default `editor`. **[changed]** two roles so writers can't manage affiliate links/settings |
| email_verified_at, remember_token, timestamps | | |

No public registration route exists. Admins are created by seeder or an artisan command.

### media **[added]**
Central Cloudinary record, referenced by everything that shows an image. Enables the Media Library, "delete unused images", and avoids duplicate uploads.

| Column | Type | Notes |
|---|---|---|
| id | bigint PK | |
| cloudinary_public_id | varchar(255) | unique |
| secure_url | text | `https://res.cloudinary.com/...` |
| format | varchar(10) | jpg, png, webp, avif |
| width, height | integer | |
| bytes | integer | |
| alt_text | varchar(255) | default alt; can be overridden per use |
| uploaded_by | FK users, nullable | `nullOnDelete` |
| timestamps | | |

Why: the brief stores `image_url` / `cover_image` / `logo_url` strings on each table. That makes it impossible to tell which Cloudinary assets are unused, and replacing an image leaves orphans. With one `media` table, each table holds a `*_media_id` FK instead.

### categories
| Column | Type | Notes |
|---|---|---|
| id, name, slug (unique), description (text, nullable) | | |
| image_media_id | FK media, nullable | **[changed]** replaces `image_url`. `nullOnDelete` |
| status | varchar(20) | `active` \| `hidden`. CHECK |
| meta_title, meta_description | varchar, nullable | **[added]** SEO for category pages |
| timestamps | | |

Delete rule: `restrict` while any product or article references it (brief §5.3). Admin must reassign first.

### brands
| Column | Notes |
|---|---|
| id, name, slug (unique), description (nullable) | |
| logo_media_id | FK media, nullable. **[changed]** replaces `logo_url` |
| timestamps | |

Delete rule: `restrict` while products reference it.

### merchants
| Column | Notes |
|---|---|
| id, name, slug (unique), website_url | e.g. Amazon, `https://www.amazon.com` |
| logo_media_id | FK media, nullable **[changed]** |
| status | `active` \| `inactive` |
| timestamps | |

### affiliate_programs
| Column | Notes |
|---|---|
| id, merchant_id (FK, `restrict`) | |
| program_name | e.g. "Amazon Associates US" |
| region | varchar(10), nullable **[added]** e.g. `US`, `UK`: Amazon programs are per-marketplace |
| tracking_configuration | JSONB, e.g. `{"tag": "orlune-20"}`. Tracking IDs only, never API secrets |
| disclosure_text | text, nullable **[added]** program-specific disclosure ("As an Amazon Associate I earn from qualifying purchases.") |
| status, timestamps | |

### products
| Column | Type | Notes |
|---|---|---|
| id | bigint PK | |
| category_id | FK, `restrict` | required |
| brand_id | FK, nullable, `restrict` | some products are unbranded |
| name, slug (unique) | | |
| short_description | varchar(300) | **[added]** product cards need a short text distinct from the full description |
| description | text | |
| editorial_review | text, nullable | **[added]** the brief requires an "editorial review" section separate from the description |
| specifications | JSONB | `[{"label": "Material", "value": "Linen"}]`, ordered list |
| pros, cons | JSONB | arrays of strings |
| rating | smallint, nullable | **[added, optional]** ORLUNE's own score 1–10 for reviews; drives structured data |
| meta_title, meta_description | varchar, nullable | **[added]** brief §5.2 "Configure SEO metadata" |
| status | varchar(20) | `draft` \| `published` \| `archived` |
| published_at | timestamptz, nullable | |
| search_vector | tsvector, generated | name (A), short_description (B), description (C). GIN index |
| timestamps | | |

Indexes: `(status, published_at)`, `category_id`, `brand_id`, GIN `search_vector`.

### product_images
| Column | Notes |
|---|---|
| id, product_id (FK, `cascade`) | images belong to the product |
| media_id | FK media, `restrict` **[changed]** replaces public_id/url duplication |
| alt_text | nullable, overrides media default |
| display_order | smallint; first = primary image |
| timestamps | |

Unique `(product_id, media_id)`.

### affiliate_links
| Column | Notes |
|---|---|
| id, product_id (FK, `cascade`), affiliate_program_id (FK, `restrict`) | |
| destination_url | text, https only, validated against the merchant's domain |
| tracking_label | varchar, nullable, internal label |
| is_primary | boolean **[added]** which link the main "Buy" button uses |
| status | `active` \| `disabled` |
| timestamps | |

Partial unique index: one `is_primary = true` per product.

### articles
| Column | Notes |
|---|---|
| id, user_id (author FK, `restrict`) | |
| title, slug (unique), excerpt | |
| type | **[added]** `review` \| `buying_guide` \| `comparison` \| `recommendation` \| `lifestyle` \| `tutorial`. The brief's content types and the blog's "article categories" filter |
| category_id | FK categories, nullable **[added]** optional topic link (e.g. a guide about "Kitchen") |
| content | text (sanitized HTML from the editor) |
| cover_media_id | FK media, nullable **[changed]** replaces `cover_image` |
| meta_title, meta_description | |
| reading_time_minutes | smallint **[added]** computed on save, not on every request |
| status | `draft` \| `scheduled` \| `published` \| `archived` |
| published_at | timestamptz; future date + `scheduled` = scheduled publishing |
| search_vector | generated tsvector (title A, excerpt B, content C) + GIN |
| timestamps | |

### article_products
`article_id` (cascade), `product_id` (restrict), `display_order`, `note` (varchar, nullable: "Best for small spaces"). **[changed]** Composite PK `(article_id, product_id)` instead of a surrogate id, which prevents duplicates.

### collections
| Column | Notes |
|---|---|
| id, name, slug (unique), description | |
| cover_media_id | FK media, nullable **[changed]** |
| meta_title, meta_description | **[added]** |
| status, published_at **[added]** | same publishing model as products |
| timestamps | |

### collection_products
`collection_id` (cascade), `product_id` (restrict), `display_order`. Composite PK `(collection_id, product_id)`. **[changed]**

### tags / article_tags
`tags`: id, name, slug (unique), timestamps **[added timestamps for consistency]**.
`article_tags`: composite PK `(article_id, tag_id)`, both cascade. **[changed]**

### affiliate_clicks
Append-only event log. No personal data.

| Column | Notes |
|---|---|
| id | bigint |
| product_id | FK, `nullOnDelete` (history survives) |
| affiliate_link_id | FK, `nullOnDelete` |
| article_id | FK, nullable, `nullOnDelete` **[added]** click came from an article, needed for "article performance" |
| clicked_at | timestamptz, indexed |
| referrer_host | varchar(255), nullable **[changed]** host only (e.g. `pinterest.com`), not the full referrer URL, which can contain personal data |
| source | varchar(50), nullable, from `utm_source` or a referrer mapping (`pinterest`, `google`, `direct`) |
| anonymous_session_id | uuid, nullable: random first-party ID, not linked to identity |

**No IP addresses stored.** Abuse protection (rate limiting, bot user-agent filtering, de-duplicating repeat clicks per session) happens at request time, not by storing IPs. Admin preview clicks are not recorded (enforced in the endpoint, Phase 5).

### site_settings
`id`, `key` (unique), `value` (JSONB), `updated_at`. **[changed]** JSONB value so settings like social links or homepage featured content can be structured.

## 4. Deferred to Later Phases

| Table | Phase | Why not now |
|---|---|---|
| `activity_log` (admin actions) | 3 | Needs auth to know who acted |
| `page_views` (analytics, traffic sources) | 5 | Designed with the tracking endpoint |
| `contact_messages` | 4 | Designed with the contact form and spam protection |

## 5. Decisions Needing Your Approval

1. **Central `media` table** instead of URL columns on each table. *Recommended*: required for a real media library, unused-image cleanup and no duplicate uploads.
2. **Article `type` + optional `category_id`** for blog categorization, instead of a separate article-categories table. *Recommended*: matches the brief's content types without extra tables.
3. **No price column.** *Recommended*: Amazon Associates rules forbid showing prices that aren't fetched live from their Product Advertising API. Stale prices are a compliance risk. The brief already says price filtering applies only "when reliable price information exists"; it can be added later with an approved API.
4. **Two admin roles** (`admin`, `editor`). Editors write articles; only admins manage affiliate links, merchants and settings.
5. **Composite primary keys** on pivot tables instead of surrogate ids.

## 6. Search Strategy

PostgreSQL full-text search with `websearch_to_tsquery('english', ?)` against the generated `search_vector` columns, ranked with `ts_rank`. No external search service. Revisit only if the catalog grows into tens of thousands of products.
