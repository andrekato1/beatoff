---
type: gap
date: 2026-11-27
author: andrekato1
summary: "npm run db:migrate on local PGlite prints \"Migrations applied.\" but never exits"
---

- **What:** with no `DATABASE_URL`, `scripts/migrate.ts` opens the local PGlite database through `createDb()`, prints "Migrations applied." and then keeps running until it's killed. It does the same on `main` as of 02408d5. `db:seed` exits normally.
- **Risk:** someone waiting for the command to finish, or a script chaining after it, hangs. The migrations themselves are applied.
- **To close:** close the PGlite client after migrating (or call `process.exit(0)` after the log line), then check that the command exits.
