---
type: gap
date: 2026-11-27
author: andrekato1
summary: "GitHub doesn't enforce the rules on main; main-watch only flags afterwards"
---

- **What:** The repo is private on GitHub Free, which doesn't enforce rulesets. Anyone with write access can push to `main`, force-push it, or merge a PR with failing checks. The main-watch workflow only flags it afterwards, by opening an issue.
- **Risk:** A bad push reaches production (once Vercel is connected) before anyone sees the issue.
- **To close:** GitHub Pro (free with the Student Developer Pack), or making the repo public. Then set up the ruleset in `infra/README.md`.
