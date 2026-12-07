# ORLUNE — Design System

Tokens are defined once in `frontend/src/app/globals.css` (Tailwind v4 `@theme`) and used as Tailwind classes.

## Color

| Token | Class example | Hex | Use |
|---|---|---|---|
| `ivory` | `bg-ivory` | `#F7F5F0` | Primary background |
| `beige` | `bg-beige` | `#EEEAE2` | Secondary background, sections |
| `charcoal` | `text-charcoal` | `#252725` | Primary text |
| `muted` | `text-muted` | `#777872` | Secondary text |
| `olive` | `text-olive` | `#777E68` | Accent, links, focus |
| `line` | `border-line` | `#E5E1D9` | Borders, dividers |
| `white` | `bg-white` | `#FFFFFF` | Cards, inputs |

## Typography

| Role | Font | Class |
|---|---|---|
| Editorial headings, wordmark | Cormorant Garamond (400/500/600) | `font-serif` |
| UI, navigation, body | DM Sans | `font-sans` (default) |

Fonts are self-hosted at build time through `next/font` (no runtime Google requests).

## Wordmark (interim)

`ORLUNE` set in Cormorant Garamond, weight 500, letter-spacing `0.3em`. A final wordmark is designed in Phase 4.

## Icons

Lucide React only. No emojis as icons. Decorative icons get `aria-hidden`.

## Principles

- Editorial, not ecommerce: generous whitespace, thin dividers, restrained radius.
- No gradients, no oversized animations. Transitions subtle (≤200ms).
- Every data view has loading, empty and error states.
