---
type: decision
date: 2026-11-26
author: andrekato1
summary: "main is the only long-lived branch; PR previews stand in for staging"
---

`main` is the only long-lived branch. There's no dev or staging branch: Vercel's per-PR preview deployments fill that role. Teammates' commits get previews only because the repo is public (see [gotcha-vercel-hobby-collaborator-deploys.md](gotcha-vercel-hobby-collaborator-deploys.md)).
