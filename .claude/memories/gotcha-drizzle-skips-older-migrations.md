---
type: gotcha
date: 2026-12-03
author: andrekato1
summary: "Drizzle silently skips a migration dated before the newest one applied; regenerate it after merging main"
---

Drizzle applies a migration only if its `when` in `web/drizzle/meta/_journal.json` is later than the newest one already applied. Say two branches each generate a migration. If the later one is deployed first, Drizzle skips the earlier one without an error. Previews don't show it, because each preview starts from an empty database.

After merging `main`, if it brought a migration newer than yours, delete yours (its `.sql`, snapshot and journal entry) and run `npm run db:generate` again. If one gets through, the production build refuses to migrate and fails, naming it (`web/src/lib/production-db.ts`). A test also fails if the journal is out of order.
