---
type: decision
date: 2026-11-27
author: andrekato1
summary: "DOCS covers docs and the dev harness; INFRA is only for the infrastructure the app runs on"
---

`[DOCS]` covers documentation and the development harness: `docs/`, READMEs, `CLAUDE.md`, `.claude/` (rules, hooks, memories, settings), `.github/` (CI, the PR template, repo scripts) and `openspec/config.yaml`. `[INFRA]` is only for the infrastructure the app runs on: Vercel, Neon, the Discord app, the domain and DNS, and their record in `infra/state.json`. The list is in `.github/commit-tags.txt`.

**Why:** the owner's work setup used INFRA for CloudFormation template changes, meaning the infrastructure itself, not the tooling around the code. PRs #1, #6 and #9 used `[INFRA]` for harness changes, before this was decided. INFRA may turn out to be unnecessary here, since Vercel and Neon are set up by hand. Revisit it once the app is live.
