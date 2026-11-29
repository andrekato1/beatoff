---
type: decision
date: 2026-11-29
author: andrekato1
summary: "PRs land as merge commits, not squashes, so main's history shows when each branch merged"
---

The repo allows only merge commits: squash and rebase merging are turned off in GitHub → Settings → General → Pull Requests. The merge commit takes the PR title as its message and the PR description as its body, so the title's `[TAG]` (checked by the `pr-title` CI job) is what heads each merge on `main`. The branch's own commits land on `main` too, and the merge commit's author is whoever clicks Merge.

**Why:** the owner turned squash off on purpose, so anyone reading the history can see clearly when a branch was merged and what it brought in.
