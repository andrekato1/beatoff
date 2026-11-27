---
type: gap
date: 2026-11-27
author: andrekato1
summary: "The hook and deny rules only bind Claude Code, and can be sidestepped"
---

- **What:** The hook and the deny rules in `.claude/settings.json` only apply to Claude Code. They block, for example, commits on `main`, untagged messages, `git add -A` and force-pushes. They fail open if Node or Git Bash is missing. The deny rules match the start of the command, so a form like `git -C web add -A` may get past them. That hasn't been tested.
- **Risk:** A rule in CLAUDE.md gets broken by a person, another AI tool or an unusual command form, and nothing notices until review.
- **To close:** Enforce on GitHub's side where possible (see [gap-main-rules-not-enforced.md](gap-main-rules-not-enforced.md)). Otherwise review.
