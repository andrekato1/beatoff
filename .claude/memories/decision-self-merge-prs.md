---
type: decision
date: 2026-11-27
author: andrekato1
summary: "Reviews aren't required; authors may merge their own PRs once CI passes"
---

Reviews are welcome but not required: authors may merge their own PRs once CI passes. Main-watch doesn't check approvals (`REQUIRED_APPROVALS` is `"0"` in `.github/workflows/main-watch.yml`).
