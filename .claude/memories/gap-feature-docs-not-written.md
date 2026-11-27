---
type: gap
date: 2026-11-27
author: andrekato1
summary: "No feature pages in docs/ are written yet; only the index and template exist"
---

- **What:** `docs/README.md` lists nine features and a page template, but every page is still marked *not written yet*. Until they exist, the specs and the code paths in that table are the only reference for how a feature works.
- **Risk:** A teammate changing a feature has to read the code from scratch, and the reasons behind decisions get lost.
- **To close:** Write one page per feature in `docs/`, from the code and the specs. A PR that changes a feature writes or updates its page.
