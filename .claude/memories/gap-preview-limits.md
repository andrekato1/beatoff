---
type: gap
date: 2026-11-27
author: andrekato1
summary: "Previews are signed out only, and share one database that every push resets"
---

- **What:**
  - **No sign-in:** Discord only accepts registered redirect addresses, and each preview has its own address. The development login is off, because Vercel runs previews as production. So previews can only be viewed signed out.
  - **One shared database:** every preview build wipes and reseeds the `preview` Neon branch (see [decision-shared-preview-database.md](decision-shared-preview-database.md)). Data typed into a preview vanishes on the next push to any PR. The last build sets the schema, so an older preview can break after a newer PR changes it. Two builds at once can collide mid-reset.
- **Risk:**
  - Submit, vote and organizer pages can't be reviewed on a preview.
  - A failed or colliding reset leaves previews broken until the next build.
  - If a later change lets real accounts sign in to previews, the reset guard will refuse to wipe the database, and every preview build will fail.
- **To close:**
  - Decide how previews sign in. A preview-only login as the seed users would keep the guard working. Start with `/opsx:explore`.
  - If collisions or schema clashes become a problem, move to a branch per preview.
