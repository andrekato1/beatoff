# Design

## Optional Edition Community Badge

- `editions.community` (`text`, nullable): `null` for official JoseLuRu editions; short host label (max 40 chars, e.g. `"Rat Cave"`) for unofficial/partner server editions.
- Editable in `/organize` ("New edition") and `/organize/editions/[id]` ("Settings"), validated and trimmed in `createEdition` / `updateEdition` and recorded in the audit log.
- Displayed as a crisp badge (`Rat Cave`) in:
  - Archive list (`web/src/app/archive/page.tsx`)
  - Edition page kicker (`web/src/app/editions/[slug]/page.tsx`)
  - Results page header (`web/src/components/ResultsView.tsx`)
  - Entry theater header (`web/src/app/entries/[id]/page.tsx`)
  - Home `#past` reel top pill row (`web/src/components/home/PastReel.tsx` via `ReelEntry.editionCommunity`)
  - Organizer editions table (`web/src/app/organize/page.tsx`) and CSV exports (`web/src/lib/export.ts`).

## Smooth Sidebar Logo & Mobile Navigation (`SiteHeader.tsx`)

- `HeroFrame` in `web/src/app/page.tsx` tags the big `BEAT OFF` hero logo container with `data-home-hero-logo`.
- `SiteHeader.tsx` (`"use client"`) checks `usePathname()`:
  - On routes other than `/`, `showBrand` is always `true`.
  - On `/`, `showBrand` starts `false` and subscribes to an `IntersectionObserver` on `[data-home-hero-logo]` (with a scroll fallback if absent), flipping to `true` as soon as the hero logo leaves the viewport.
  - On desktop (`lg+`), the sidebar brand container animates via CSS grid-row collapse (`grid-rows-[0fr] opacity-0` → `grid-rows-[1fr] opacity-100` with `transition-[grid-template-rows,opacity,margin] duration-300 ease-out`) so the menu links below glide smoothly without layout jank.
- On mobile (`< lg`), the 56px top bar shows the brand link on the left and a compact right cluster (`Sign in` when signed out, or user avatar link when signed in, plus a `Menu` toggle button). Tapping the menu button opens a sharp full-width panel directly beneath the header listing `Beatoff #N`, `Archive`, `Organize`, and the account/sign-out controls, closing automatically on route change or Escape.
