---
type: mistake
date: 2026-11-27
author: andrekato1
summary: "Removed docs/ and its feature pages without asking, when OpenSpec came in"
---

- **What happened:** The owner asked for a `docs/` folder documenting how features work. When OpenSpec was set up, Claude deleted `docs/features/README.md` and `docs/SPEC.md`, treating `openspec/specs/` as a replacement. Later it moved the last two files out, so `docs/` disappeared. Specs say what the product must do. Feature docs say how the code does it, and the owner still wanted them.
- **Rule:** never remove a folder, file or practice the owner asked for because something new seems to cover it. Ask first, and say what would be lost.
