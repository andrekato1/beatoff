---
type: fact
date: 2026-12-13
author: andrekato1
summary: "Beatoff #1, #2 and Rat Cave #5 to #7 were imported into production by hand on 2026-12-13"
---

The owner ran `npm run db:import-archive` against Neon's `production` branch on 2026-12-13. Checked on the live site the same day: 5 editions, 40 entry pages and 634 comments, all loading.

- **Deploys don't run it.** Editions added to `web/scripts/archive-data.ts` later need another run. It skips editions that already exist.
- **If it stops halfway,** it doesn't use a transaction, so the unfinished edition stays and the next run skips it. Run it again with `-- --overwrite`, which deletes and re-imports every archive edition in the script, losing any edits made on the site.
