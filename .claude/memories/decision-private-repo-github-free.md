---
type: decision
date: 2026-11-27
author: andrekato1
summary: "The repo is private on GitHub Free, so the rules on main hold by agreement"
---

The GitHub repo is private, on GitHub Free. GitHub only enforces rulesets on private repos from Pro up, so the rules on `main` hold by agreement. Those rules are: PRs only, green CI, no force-push. The Claude hook and deny rules stop Claude, and the main-watch workflow opens an issue for any push to `main` that skips them. See [infra/README.md](../../infra/README.md#setting-up-github) and [gap-main-rules-not-enforced.md](gap-main-rules-not-enforced.md).
