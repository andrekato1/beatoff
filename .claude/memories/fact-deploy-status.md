---
type: fact
date: 2026-11-27
author: andrekato1
summary: "Production is live at beatoff-ten.vercel.app (Vercel, Neon, Discord app); previews aren't configured"
---

Production has been live at https://beatoff-ten.vercel.app since 2026-11-27, with no custom domain yet.
- **Vercel:** the project `beatoff` deploys `main`, with root directory `web` and Node 24.x.
- **Database:** the Neon project `Beatoff`, branch `production`.
- **Sign-in:** the Discord app's redirect is `/auth/callback` on that address. Sign-in was checked by hand that day.
- **Environment variables:** all six are set for Production only.

Preview deployments have no variables yet (see [gap-previews-not-configured.md](gap-previews-not-configured.md)). IDs and settings are in [infra/state.json](../../infra/state.json).
