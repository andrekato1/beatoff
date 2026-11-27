---
type: decision
date: 2026-11-26
author: andrekato1
summary: "100% unit-test coverage, enforced by a ratchet in vitest.config.ts"
---

The goal is 100% unit-test coverage of `web/src`. CI enforces it with a ratchet in `web/vitest.config.ts`: the thresholds rise automatically and CI fails if coverage drops. Coverage was about 8% when the goal was set, and reached 100% on 2026-11-27.
