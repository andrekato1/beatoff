---
type: gap
date: 2026-11-28
author: jj0han
summary: "Home, edition page and site chrome have the new look; other inner pages use the old markup with restyled shared classes"
---

- **What:** The frontend revamp (branch `jj0han/home-revamp`) rebuilt the home page, the edition page, the header (a fixed menu column on the right from `lg` up) and the footer with Tailwind v4 and shadcn on base-ui. Every other page still renders the old `globals.css`/`app.css` markup. Those files now load in Tailwind's base layer (imported from `tailwind.css`), their tokens use the new palette (pure black, fuchsia `#c45aff`, yellow `#fff559`), and the shared classes (`.btn`, `.tag`, `.page-title`, `.panel`, `.notice`, `.timeline`, `.empty`) are restyled at the end of `app.css`. Only the archive and sign-in pages were looked at, not every page.
- **Risk:** Inner pages can look off next to the new home, and preflight resets (margins, list styles, button styles) may have changed details that the old CSS didn't set explicitly.
- **To close:** Redesign the inner pages in the new style, then delete the old CSS they no longer use.
