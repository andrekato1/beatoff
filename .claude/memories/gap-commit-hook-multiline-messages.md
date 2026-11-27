---
type: gap
date: 2026-11-27
author: andrekato1
summary: "The commit hook rejects multi-line -m messages"
---

- **What:** `.claude/hooks/guard-main.mjs` splits a command on newlines before reading quotes. A `git commit -m "[DOCS] Subject` followed by more lines is read as the subject `[DOCS]` and refused.
- **Risk:** Claude can't commit with a multi-line `-m`. It has to use `-F -` with a heredoc, which works.
- **To close:** Read quoted strings before splitting on newlines. Another session took this on; it isn't on `main` yet.
