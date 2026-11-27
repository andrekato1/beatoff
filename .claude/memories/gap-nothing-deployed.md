---
type: gap
date: 2026-11-27
author: andrekato1
summary: "Nothing is deployed yet, so nothing has run outside tests"
---

- **What:** The Discord app, Neon database and Vercel project don't exist yet. The app has only run locally and in tests.
- **Risk:** Problems that only show up in production (Discord sign-in, Neon connections, Vercel build settings) are still unknown.
- **To close:** Follow `web/README.md` → Going live, then test a teammate's PR (see [gotcha-vercel-hobby-collaborator-deploys.md](gotcha-vercel-hobby-collaborator-deploys.md)).
