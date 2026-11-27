---
type: gap
date: 2026-11-27
author: andrekato1
summary: "Unscored entries share a placement with each other"
---

- **What:** Two or more entries with no scores share a placement in the computed results.
- **Risk:** Results look odd if an entry gets no votes. It's a spec question rather than a clear bug.
- **To close:** Decide how unscored entries should place, through an OpenSpec change to `results`.
