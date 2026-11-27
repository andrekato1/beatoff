---
type: gap
date: 2026-11-27
author: andrekato1
summary: "Nothing stops merging a PR while its CI is still running"
---

- **What:** Without an enforced ruleset, GitHub lets a PR be merged while its checks are still running. #7 was merged while `checks` was in progress. It passed afterwards, but main-watch rightly opened issue #8.
- **Risk:** A PR whose CI later fails is already on `main`.
- **To close:** Wait for green before merging. An enforced ruleset with required checks would block it.
