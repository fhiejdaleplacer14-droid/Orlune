# Phase 5 — Content Management & Affiliate Tracking: Report

- **Status:** Complete 2026-12-08, not yet committed
- **Date:** 2026-12-08
- **Branch:** `main` (the owner works on `main` directly)
- **Plan and decision log:** [phase-5-plan.md](phase-5-plan.md)

## Summary

ORLUNE can now be run entirely from the admin. Articles are written in a rich-text editor, with recommended products, badges such as "Best overall", tags, a cover, scheduling and a full-page preview. Collections, tags, site settings and the contact inbox have their own screens. Every change is logged on the dashboard and refreshes the public site within seconds.

The site now counts page views as well as store clicks, without cookies, IP addresses or third-party scripts, and the owner's own visits are left out. A new Analytics screen shows views and clicks per day, the most viewed and most clicked products, how each article performs and where visitors came from. Clicks are never presented as sales.

The public site now looks and works like an affiliate review site:

- articles open with a ranked "top picks" box and end with a comparison table;
- product cards show star ratings and a "Top rated" badge;
- product pages lead with a "Quick verdict";
- the homepage has a short trust line and a "Top-rated picks" row near the top;
- category pages open on the best-rated pieces.

## Acceptance Criteria

- [x] **Articles can be written, scheduled, previewed and published from the admin.** Covered by `ArticleManagementTest` (11 tests). The editor's toolbar and link checks are covered by `rich-text-editor.test.tsx`.
- [x] **Saved article HTML is always cleaned.** `ArticleHtmlSanitizer` runs on every save (`ArticleHtmlSanitizerTest`). The editor offers only what the sanitizer keeps.
- [x] **Collections, tags, settings and messages are managed in the admin.** Covered by `CollectionManagementTest`, `TagManagementTest`, `SettingsManagementTest` and `ContactInboxTest`. Settings and the inbox are admin-only.
- [x] **Page views are counted without cookies or personal data.** `PageViewTest` (5) and `page-view.test.ts`. The endpoint sets no cookies (checked with curl). Staff browsers are skipped, for clicks as well.
- [x] **Analytics use real numbers and never call a click a sale.** `AnalyticsTest` (3). The dashboard and analytics screens both carry the "a click is not a sale" note.
- [x] **Saving refreshes the public site.** `PublicSiteCacheTest` (3) and `route.test.ts` (4). Checked end to end locally: the backend call to `/api/revalidate` returns 200.
- [x] **New tables are on the live database.** `admin_activities` and `page_view_days` were applied to Supabase on 2026-12-08 (24 migrations), with RLS on and no access for Supabase's public roles.

## What Was Built

### Admin

| Screen | Route | Highlights |
|---|---|---|
| Dashboard | `/admin` | Page views (30 days), clicks, products, articles and unread messages, each linking to its screen. Most clicked products, recent articles and a "Recent changes" feed |
| Analytics | `/admin/analytics` | 7, 30 or 90 days. Totals, click rate (clicks per page view, counted only from the day views started being recorded), a daily bar chart for views and one for clicks (each with a table view), the most viewed and most clicked products, articles, and referring sites |
| Articles | `/admin/articles` | Filters by status and type, click counts. The form covers writing, recommended products with badges, tags, cover image, publishing (draft, scheduled, published, archived) and search engine fields |
| Article preview | `/admin/preview/articles/{id}` | The saved article exactly as readers will see it, drafts included, under a "Preview" banner |
| Collections | `/admin/collections` | Name, description, cover, products in a chosen order, status |
| Tags | `/admin/tags` | Add, rename and delete in place, with article counts |
| Messages | `/admin/messages` | Inbox with an unread filter and a badge in the sidebar. Opening a message marks it read; "Reply by email" opens your mail app |
| Settings | `/admin/settings` | Site name, tagline, contact email, homepage featured article and collections, social links, default search text and the affiliate disclosures |

The rich-text editor (Tiptap) offers headings, bold, italic, underline, strikethrough, lists, quotes, divider lines, links and images from the media library. Every toolbar button has a label and shortcut hint and works by keyboard. Selected images can be given a description (alt text). It shows a live word count and reading time, and uses the same styles as the published article.

### Public site

| Where | What changed |
|---|---|
| Homepage | A trust line under the hero, repeating promises the About page already makes. A "Top-rated picks" row right after the featured story. Featured article and collections come from Settings |
| Articles | A ranked "Our top picks at a glance" box with badges, ratings and store buttons; a "Compare our picks" table after the article when there are two or more picks |
| Product cards | Star ratings next to the score, and a "Top rated" badge for 9 or 10 (an editor's note shows instead when there is one) |
| Product pages | A "Quick verdict" box: score, stars, the top three reasons and a link to the full review |
| Categories, Explore | New "Top rated" sort; category pages use it by default |
| Footer, contact | Tagline and social links from Settings; the contact email from Settings when set |
| Privacy, cookies | Explain the page-view count. The button wording now matches the site ("Check on Amazon") |

### Tracking and refresh

- `POST /page-views` stores daily totals per page and referring site, in the Asia/Manila day. The beacon sends the referring site only for the first page of a tab.
- Signing in to the admin marks the browser as staff (a `localStorage` flag), and staff page views and clicks are not counted.
- Every admin save writes an `admin_activities` row and, after the response, calls the frontend's `/api/revalidate` with a shared secret. A failed call is logged and the save still succeeds.

## Verification

| Check | Result |
|---|---|
| Backend tests (`php artisan test`) | 181 passed, 714 assertions |
| Frontend tests (`vitest`, in the frontend container) | 65 passed, 13 files |
| `tsc --noEmit`, `eslint src` | Clean |
| Pint | Passed |
| `next build` (production) | Passed; every new admin route builds |
| Browser pass (public) | Homepage trust line and top-rated row, article top picks and comparison table, Explore "Top rated" sort, product Quick verdict. No console errors |
| Browser pass (admin) | Dashboard, article editor (load, save, product search, Ctrl+B by keyboard, word count), preview, analytics, settings save, inbox read/unread with the sidebar badge updating |
| Staff exclusion | After signing in, visiting public pages adds no page views |
| Page views end to end | Visits in the browser appear in `page_view_days`; the endpoint sets no cookies |
| Refresh end to end | Backend → `/api/revalidate` returns 200 |
| Production database | 2 migrations applied; RLS on, `anon` and `authenticated` have no access; only the expected "RLS enabled, no policy" notices |

## Known Limitations

- **Local admin password was reset** for the browser pass (the old one was lost). The new one is in this session's scratchpad file `local-admin.txt`; reset it again via tinker if that file is gone.
- **The live site can't receive refresh calls yet.** The backend is hosted in Phase 7. Until then the live site updates within minutes, as before. When it is hosted, set the same `REVALIDATE_SECRET` on Netlify and the backend, and point `FRONTEND_REVALIDATE_URL` at `https://<site>/api/revalidate`.
- **Frontend tests must run in the container.** On the Windows host, Vitest currently fails to start (every file errors before running). Inside the container all 65 pass.
- **Clicks are not sales.** Commissions still come from each affiliate program's own reports.
