---
type: gotcha
date: 2026-11-29
author: andrekato1
summary: "GitHub ignores the index's union merge rule, and union merges bring back deleted lines"
---

`.gitattributes` gives `MEMORY.md` git's `union` merge driver, but only a local `git merge` uses it. GitHub's own merge ignores it. On 2026-11-29, #18 and #19 both edited the Decisions list in the index. Once #18 merged, GitHub marked #19 as conflicting, though `git merge origin/main` ran cleanly on the branch.

Where the two sides clash, union keeps both sides' lines instead of choosing. So a line one branch deleted comes back if the other branch added a line right next to it. That's how the index line for the deleted `decision-private-repo-github-free.md` came back.

When GitHub says a PR conflicts, merge `origin/main` into the branch locally and push. Then check the index for lines whose files no longer exist, and for duplicates:

```bash
# `file.md` in the "How to add" example always shows as missing; ignore it.
cd .claude/memories && grep -o '(\([^)]*\.md\))' MEMORY.md | tr -d '()' | while read f; do [ -f "$f" ] || echo "missing: $f"; done
```
