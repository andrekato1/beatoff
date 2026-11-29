---
type: decision
date: 2026-11-28
author: andrekato1
summary: "The repo is public, so Vercel Hobby deploys teammates' commits; rules on main aren't enforced yet"
---

The owner made the GitHub repo public on 2026-11-28. Before that it was private on GitHub Free.

**Why:** Vercel Hobby only deploys a private repo's commits when the owner wrote them, so a teammate's branch got no preview, not even one the owner started by hand from the dashboard. Collaboration on public repos is free on Hobby. See [gotcha-vercel-hobby-collaborator-deploys.md](gotcha-vercel-hobby-collaborator-deploys.md). It was done in a hurry to show the team the frontend revamp; whether to stay public long term (versus Vercel Pro or another host) is still the owner's call.

What follows:
- Everything in the repo and its history is readable by anyone, including every commit author's email address. Never commit secrets or personal details; that was already the rule.
- GitHub Free enforces rulesets on public repos, so the ruleset in [infra/README.md](../../infra/README.md#setting-up-github) can now be turned on. Until it is, the rules on `main` still hold by agreement: see [gap-main-rules-not-enforced.md](gap-main-rules-not-enforced.md).
