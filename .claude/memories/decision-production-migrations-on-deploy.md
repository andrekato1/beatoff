---
type: decision
date: 2026-12-03
author: andrekato1
summary: "Production builds apply pending migrations after next build; a failed migration fails the deploy"
---

Every Vercel production build ends with `web/scripts/migrate-production.ts`, which applies the migrations production doesn't have yet. The rules are in `web/src/lib/production-db.ts`. This replaces running them by hand. How it behaves is in `web/README.md` → Going live, step 6.

**Why:**
- **Automatic:** by hand, migrations 0002 and 0003 were forgotten, and every page of the live site returned a 500 from 2026-11-30 until this was deployed.
- **After `next build`:** a failed build never touches the database, and a failed migration fails the deploy, so the previous version keeps serving.
- **No new variable:** the direct address comes from the pooled `DATABASE_URL`. A second variable could point at another Neon branch, and the migration would go there.
- **Consequence:** a push to `main` now changes the production database too, so protecting `main` matters more (see [gap-main-rules-not-enforced.md](gap-main-rules-not-enforced.md)).
