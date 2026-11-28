---
type: mistake
date: 2026-11-27
author: andrekato1
summary: "Opened a PR before running openspec validate and the harness tests, and wrote \"see CI\" instead"
---

- **What happened:** for the preview database PR, I ran the four `web/` checks but not `openspec validate --all --strict` or the harness tests (`node --test ".github/scripts/*.test.mjs" ".claude/hooks/*.test.mjs"`). I opened the PR with "see CI" for them. Both passed when run afterwards, and the description was corrected.
- **Rule:** before `gh pr create`, run all six checks from CLAUDE.md → Before opening a PR, including the two root ones, even when the change seems to touch only `web/`. A PR description lists results that were actually run, never "see CI".
