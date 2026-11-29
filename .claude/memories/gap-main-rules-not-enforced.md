---
type: gap
date: 2026-11-27
author: andrekato1
summary: "GitHub doesn't enforce the rules on main; main-watch only flags afterwards"
---

- **What:** The `main` ruleset isn't turned on. The repo is public since 2026-11-28, so GitHub Free can enforce it, but nobody has set it up yet. Anyone with write access can push to `main`, force-push it, or merge a PR with failing checks. The main-watch workflow only flags it afterwards, by opening an issue.
- **Risk:** A bad push reaches production (once Vercel is connected) before anyone sees the issue.
- **To close:** set up the ruleset in `infra/README.md`.
