---
type: gap
date: 2026-11-27
author: andrekato1
summary: "Database tests time out when the machine is busy; the suite passes with fewer workers"
---

- **What:** With the default number of Vitest workers, `npm run test:coverage` failed twice in a row on 2026-11-27 with 23 tests reporting "Hook timed out in 30000ms". Every failure was in a test file that sets up an in-memory PGlite database. The machine's CPU was at about 65% from other programs. The same code passed with `npx vitest run --coverage --maxWorkers=3`, and passed earlier the same day.
- **Risk:** Local runs fail for reasons unrelated to the change, so people learn to ignore red tests. A slow CI runner could fail the same way.
- **To close:** In its own PR in `web/`, cap the workers in `web/vitest.config.ts` (for example `maxWorkers`), or raise `hookTimeout`, or share one PGlite instance per worker. Then check that a run on a busy machine passes.
