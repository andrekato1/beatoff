---
type: gap
date: 2026-11-27
author: andrekato1
summary: "The hook and deny rules only bind Claude Code, and can be sidestepped"
---

- **What:** The hook (`.claude/hooks/guard-main.mjs`) and the deny rules in `.claude/settings.json` only apply to Claude Code. They block commits on `main`, untagged messages, amending pushed commits, staging everything at once, force-pushes, rebases and `gh pr merge`. They fail open if Node or Git Bash is missing. A few gaps remain:
  - The deny rules match the start of the command, so a form like `git -C web add -A` may get past them. That hasn't been tested.
  - A commit written in the editor, with no `-m` or `-F`, skips the tag check. Claude can't use an editor anyway.
  - `.claude/hooks/session-start.mjs` has no automated tests.
- **Risk:** A rule in CLAUDE.md gets broken by a person, another AI tool or an unusual command form, and nothing notices until review.
- **To close:** Enforce on GitHub's side where possible (see [gap-main-rules-not-enforced.md](gap-main-rules-not-enforced.md)). Otherwise review. Add tests for the session-start hook.
