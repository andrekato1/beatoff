---
type: gap
date: 2026-11-27
author: andrekato1
summary: "Vercel previews have no database or sign-in, so PRs can't be tried there yet"
---

- **What:** Vercel's environment variables are set for Production only.
  - **Database:** a preview has no `DATABASE_URL`, so every page that reads the database fails.
  - **Sign-in:** Discord only accepts registered redirect addresses, and each preview has its own address, so Discord sign-in can't work there even with variables set. The development login is off, because Vercel runs previews as production.
- **Risk:** PR previews can't stand in for staging, despite [decision-main-only-branch.md](decision-main-only-branch.md). Changes are only seen for real once they're on production. Also, if someone ticks Preview on `DATABASE_URL`, previews would write to the production database.
- **To close:**
  - Give previews their own Neon branch, and run migrations on deploy.
  - Then decide how previews sign in: stay signed-out, a preview-only test login, or routing sign-in through production. Start that with `/opsx:explore`.
