---
type: gap
date: 2026-12-03
author: andrekato1
summary: "The production migration step has never run against Neon; its first deploy is the real test"
---

- **What:** `web/scripts/migrate-production.ts` was tested against PGlite and an unreachable host, not against Neon. The direct address it derives from the pooled `DATABASE_URL` is unproven too.
- **Risk:** The first production deploy with it could fail. Vercel would keep serving the previous version, which returns a 500 on every page until the migrations are applied.
- **To close:** After that deploy, check that the build log ends with `Migrated production: 0002_square_scorpion, 0003_melted_wiccan, 0004_dazzling_magdalene.` and that the home page loads. If it failed, migrate by hand (`web/README.md` → Going live, step 6).
