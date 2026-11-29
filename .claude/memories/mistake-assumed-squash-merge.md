---
type: mistake
date: 2026-11-29
author: andrekato1
summary: "Wrote that a PR was squash-merged without checking; the repo only allows merge commits"
---

- **What happened:** in the Vercel gotcha, Claude wrote that #17 was squash-merged with the PR's author as commit author, taking CLAUDE.md's "PRs are squash-merged" at its word. The repo has squash merging turned off and allows only merge commits titled with the PR title, so the merge commit's author is whoever clicks Merge. The entry was corrected in the same PR.
- **Rule:** before stating how something merged or deployed, check it: `git log -1 --format=%p <sha>` (two parents means a merge commit) and `gh api repos/<owner>/<repo> --jq '{allow_squash_merge,allow_merge_commit}'`.
