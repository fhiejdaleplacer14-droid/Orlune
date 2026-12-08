# ORLUNE — Design System

Tokens are defined once in `frontend/src/app/globals.css` (Tailwind v4 `@theme`) and used as Tailwind classes.

## Color

| Token | Class example | Hex | Use |
|---|---|---|---|
| `ivory` | `bg-ivory` | `#F7F5F0` | Primary background |
| `beige` | `bg-beige` | `#EEEAE2` | Secondary background, sections |
| `charcoal` | `text-charcoal` | `#252725` | Primary text |
| `muted` | `text-muted` | `#686863` | Secondary text (darkened in Phase 6 to pass WCAG AA: 4.67:1 on beige) |
| `olive` | `text-olive` | `#656B58` | Accent, links, focus (darkened in Phase 6 to pass WCAG AA: 4.61:1 on beige) |
| `line` | `border-line` | `#E5E1D9` | Borders, dividers |
| `white` | `bg-white` | `#FFFFFF` | Cards, inputs |

## Typography

| Role | Font | Class |
|---|---|---|
| Editorial headings, wordmark | Cormorant Garamond (400/500/600) | `font-serif` |
| UI, navigation, body | DM Sans | `font-sans` (default) |

Fonts are self-hosted at build time through `next/font` (no runtime Google requests).

## Wordmark and favicon

The wordmark is typeset, with no symbol (brief): `ORLUNE` in Cormorant Garamond, weight 500, letter-spacing `0.3em` (`components/site/wordmark.tsx`). The favicon (`app/icon.svg`) is a single thin oval "O" in charcoal on ivory.

## Icons

Lucide React only. No emojis as icons. Decorative icons get `aria-hidden`.

## Public site patterns (Phase 4)

| Pattern | Where | Notes |
|---|---|---|
| Page header | `components/site/page-header.tsx` | Olive uppercase eyebrow, serif title, muted intro. Content width `max-w-6xl` |
| Product card | `components/product/product-card.tsx` | 4:5 image, brand eyebrow, serif name, two-line summary, ORLUNE rating. The whole card is one link |
| Article card | `components/article/article-card.tsx` | 3:2 cover, type label in olive, serif title |
| Collection card | `components/collection/collection-card.tsx` | 4:5 cover with the title on a charcoal band |
| Buttons | inline classes | Primary: charcoal pill. Secondary: white pill with a thin border. Buy buttons read "View on {store}" with an external-link icon |
| Images | `components/ui/cloudinary-image.tsx` | Cloudinary transforms `c_fill,g_auto,ar_…,w_…,f_auto,q_auto`, sized for the slot |
| States | `ui/skeleton.tsx`, `ui/empty-state.tsx`, `site/unavailable.tsx` | Pulse skeletons (off with reduced motion), serif empty-state title, calm "temporarily unavailable" |
| Article body | `.article-body` in `globals.css` | 17px, line-height 1.8, serif h2/h3, olive links. No typography plugin |
| Focus | everywhere | Olive outline or ring. Cards show a ring around the whole card |

Ratings are ORLUNE's own scores out of 10. No stars, no store ratings and no prices are ever shown.

## Principles

- Editorial, not ecommerce: generous whitespace, thin dividers, restrained radius.
- No gradients, no oversized animations. Transitions subtle (≤200ms).
- Every data view has loading, empty and error states.
