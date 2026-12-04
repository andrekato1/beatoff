---
type: decision
date: 2026-11-27
author: andrekato1
summary: "Previews share one schema-only Neon branch, wiped and reseeded with sample data on every preview build"
---

All Vercel previews use one Neon branch, `preview`, created as **schema only** so it never held production data. On every preview build, `web/scripts/preview-db.ts` wipes it, runs the PR's migrations and loads the seed's sample data. The guard is in `web/src/lib/preview-db.ts`: it refuses to wipe a database holding any account whose Discord ID isn't one of the seed's fake IDs. Production holds real accounts, so a mistyped variable can't wipe it. Setup steps are in `web/README.md` → Previews.

**Why:**
- **One shared branch:** a branch per preview needs Neon's Vercel integration (a new connected service) and copies production data into each preview.
- **Reseed on every deploy:** the seed's dates are relative to the day it runs, so voting on Beatoff #4 stays open. Dropping the schema also clears migrations left by abandoned PRs.
- **The data guard:** a guard on environment variables alone fails in the likeliest accident, someone ticking Preview on the production `DATABASE_URL`.
- **Production is never reset.** Its builds only apply pending migrations (see [decision-production-migrations-on-deploy.md](decision-production-migrations-on-deploy.md)).
