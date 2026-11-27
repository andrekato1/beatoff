---
type: gap
date: 2026-11-27
author: andrekato1
summary: "Most feature pages in docs/ aren't written yet; only Discord sign-in has one"
---

- **What:** `docs/README.md` lists nine features and a page template. Only Discord sign-in has a page so far (`docs/sign-in.md`, which doesn't cover roles yet). Every other feature is still marked *not written yet*. Until those pages exist, the specs and the code paths in that table are the only reference for how a feature works.
- **Risk:** A teammate changing a feature has to read the code from scratch, and the reasons behind decisions get lost.
- **To close:** Write one page per feature in `docs/`, from the code and the specs. A PR that changes a feature writes or updates its page.
