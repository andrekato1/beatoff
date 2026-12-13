# Memory index

The team's shared memory for Claude. Each entry is its own Markdown file in this folder, listed below with one line. It's committed, so it goes with the repo to every machine and survives compacting and new sessions. Nothing is saved in Claude Code's own per-machine memory. See [CLAUDE.md](../../CLAUDE.md) → Memory.

**Read this index at the start of each session, and again after compacting. Open any entry that bears on the task.** Save important findings the moment they happen, not at the end of the task.

## How to add a memory

1. Create one file per entry, named `<type>-<short-slug>.md`. Use one of these types:
   - `fact`: what's set up and where, accounts and addresses, the current state.
   - `decision`: a choice and the reason for it.
   - `plan`: roadmap items, and what's still needed from someone.
   - `gotcha`: a surprise or trap worth knowing before you hit it.
   - `gap`: a gap, defect or risk in what we shipped.
   - `mistake`: a mistake Claude made here, and the rule that prevents it.
2. Start the file with this frontmatter, then write the entry in a few sentences:

   ```markdown
   ---
   type: decision
   date: 2026-11-27
   author: github-username
   summary: "One line, the same as its line in this index"
   ---

   The fact or decision. For a decision, add **Why:** with the reason.
   ```

   - A `gap` body uses three bullets: **What**, **Risk** and **To close**.
   - A `mistake` body uses two: **What happened** and **Rule**.
3. Add its line to this index under the matching heading, in the same edit: `- [file.md](file.md): summary`.

## Rules

- **No secrets.** Never write passwords, API keys, tokens, client secrets or connection strings. Everyone with repo access can read these files. Write *where* a secret lives ("in Vercel → Environment Variables as `DISCORD_CLIENT_SECRET`"), never its value.
- **Personal details:** only write down a person's own email address or other personal details if they agreed to it. Service addresses, such as a sender address, are fine.
- **Stale entries:** when an entry stops being true, update or delete its file and its index line in the same PR as the change.
- **Gaps:** when a PR fixes a gap, delete that gap's file and index line in that PR.
- **Mistakes:** never edit or delete someone else's `mistake` entry. If one is obsolete, add a new entry saying so. If the same mistake shows up twice, suggest turning its rule into a rule in CLAUDE.md.
- **Where detail lives:** detailed service settings go in [infra/state.json](../../infra/state.json), and how the product behaves in [openspec/specs/](../../openspec/specs/). An entry states the fact and links to the detail.
- **Merging:** this index uses git's `union` merge driver, so index lines added on different branches merge without conflicts. Check that it still reads cleanly after a merge.

## Facts

- [fact-deploy-status.md](fact-deploy-status.md): Production is live at beatoff-ten.vercel.app (Vercel, Neon, Discord app); previews use a sample-data database
- [fact-past-editions-imported.md](fact-past-editions-imported.md): Beatoff #1, #2 and Rat Cave #5 to #7 were imported into production by hand on 2026-12-13

## Decisions

- [decision-specs-from-original-spec.md](decision-specs-from-original-spec.md): The approved product spec became the OpenSpec specs; docs/SPEC.md is gone
- [decision-design-not-final.md](decision-design-not-final.md): The current look (mockup A) is a placeholder; the frontend revamp may replace the whole visual identity
- [decision-results-show-avatars.md](decision-results-show-avatars.md): Results show each team member's Discord avatar
- [decision-youtube-links-only.md](decision-youtube-links-only.md): Entries are YouTube links only, on purpose
- [decision-main-only-branch.md](decision-main-only-branch.md): main is the only long-lived branch; PR previews stand in for staging
- [decision-coverage-ratchet.md](decision-coverage-ratchet.md): 100% unit-test coverage, enforced by a ratchet in vitest.config.ts
- [decision-free-hosting.md](decision-free-hosting.md): Vercel Hobby and Neon's free plan; about $1/month for the domain
- [decision-shared-preview-database.md](decision-shared-preview-database.md): Previews share one schema-only Neon branch, wiped and reseeded with sample data on every preview build
- [decision-production-migrations-on-deploy.md](decision-production-migrations-on-deploy.md): Production builds apply pending migrations after next build; a failed migration fails the deploy
- [decision-neon-over-supabase.md](decision-neon-over-supabase.md): Neon, not Supabase, because Supabase's free projects pause
- [decision-hand-written-discord-oauth.md](decision-hand-written-discord-oauth.md): Discord sign-in is written by hand, not with Auth.js
- [decision-voting-not-blind.md](decision-voting-not-blind.md): Voting isn't blind: team names show on the ballot
- [decision-self-merge-prs.md](decision-self-merge-prs.md): Reviews aren't required; authors may merge their own PRs once CI passes
- [decision-merge-commits.md](decision-merge-commits.md): PRs land as merge commits, not squashes, so main's history shows when each branch merged
- [decision-public-repo.md](decision-public-repo.md): The repo is public, so Vercel Hobby deploys teammates' commits; rules on main aren't enforced yet
- [decision-openspec-workflow.md](decision-openspec-workflow.md): Every behaviour change goes through OpenSpec; CLI pinned to v2.2.0
- [decision-memory-in-repo.md](decision-memory-in-repo.md): Claude's memory is one file per entry in .claude/memories, never per-machine
- [decision-commit-tag-meanings.md](decision-commit-tag-meanings.md): DOCS covers docs and the dev harness; INFRA is only for the infrastructure the app runs on
- [decision-lint-enforces-conventions.md](decision-lint-enforces-conventions.md): Prettier (width 120) and ESLint rules check the code conventions in CI, not just CLAUDE.md prose

## Plans

- [plan-v1-scope.md](plan-v1-scope.md): v1 (built): the full loop for one edition
- [plan-next-polish.md](plan-next-polish.md): Next: results reveal, branding, Discord webhook, OG images
- [plan-not-planned.md](plan-not-planned.md): Not planned: file uploads, other languages, blind voting
- [plan-needed-from-owner.md](plan-needed-from-owner.md): Still needed from the owner: a domain name

## Gotchas

- [gotcha-vercel-hobby-collaborator-deploys.md](gotcha-vercel-hobby-collaborator-deploys.md): Vercel Hobby only deploys teammates' commits because the repo is public
- [gotcha-drizzle-skips-older-migrations.md](gotcha-drizzle-skips-older-migrations.md): Drizzle silently skips a migration dated before the newest one applied; regenerate it after merging main
- [gotcha-memory-index-union-merge.md](gotcha-memory-index-union-merge.md): GitHub ignores the index's union merge rule, and union merges bring back deleted lines

## Known gaps

- [gap-no-uptime-alert.md](gap-no-uptime-alert.md): Nothing tells anyone when the live site is down
- [gap-edition-numbers-shared-with-rat-cave.md](gap-edition-numbers-shared-with-rat-cave.md): Rat Cave #5 to #7 hold those numbers, so an official Beatoff #5 can't be created
- [gap-results-date-has-no-year.md](gap-results-date-has-no-year.md): Results pages of past editions show the publish date without its year
- [gap-results-preview-during-voting.md](gap-results-preview-during-voting.md): Organizers can see the running results while voting is open, which the voting spec forbids
- [gap-audit-misses-rules-changes.md](gap-audit-misses-rules-changes.md): The audit log doesn't record changes to an edition's rules or brief
- [gap-main-rules-not-enforced.md](gap-main-rules-not-enforced.md): GitHub doesn't enforce the rules on main; main-watch only flags afterwards
- [gap-merge-before-ci-finishes.md](gap-merge-before-ci-finishes.md): Nothing stops merging a PR while its CI is still running
- [gap-guards-only-bind-claude.md](gap-guards-only-bind-claude.md): The hook and deny rules only bind Claude Code, and can be sidestepped
- [gap-preview-limits.md](gap-preview-limits.md): Previews are signed out only, and share one database that every push resets
- [gap-no-browser-tests.md](gap-no-browser-tests.md): Coverage is 100% but unit tests only; nothing runs in a real browser
- [gap-tests-mock-own-modules.md](gap-tests-mock-own-modules.md): A few tests mock the app's own modules, which can drift
- [gap-unscored-entries-tie.md](gap-unscored-entries-tie.md): Unscored entries share a placement with each other
- [gap-esbuild-scripts-and-font-warning.md](gap-esbuild-scripts-and-font-warning.md): esbuild's install scripts don't run, and the build warns about a font
- [gap-feature-docs-not-written.md](gap-feature-docs-not-written.md): Most feature pages in docs/ aren't written yet; only Discord sign-in has one
- [gap-db-tests-time-out-under-load.md](gap-db-tests-time-out-under-load.md): Database tests time out when the machine is busy; the suite passes with fewer workers
- [gap-conventions-prose-only.md](gap-conventions-prose-only.md): Some CLAUDE.md conventions are prose only; the server action pattern and user-facing text matter most
- [gap-local-migrate-hangs.md](gap-local-migrate-hangs.md): npm run db:migrate on local PGlite prints "Migrations applied." but never exits
- [gap-inner-pages-old-look.md](gap-inner-pages-old-look.md): Home, edition page and site chrome have the new look; other inner pages use the old markup with restyled shared classes

## Claude's mistakes

- [mistake-plan-limit-from-forums.md](mistake-plan-limit-from-forums.md): Stated a Vercel plan limit as fact from forum threads
- [mistake-removed-feature-docs.md](mistake-removed-feature-docs.md): Removed docs/ and its feature pages without asking, when OpenSpec came in
- [mistake-commit-without-branch-check.md](mistake-commit-without-branch-check.md): Tried to commit without checking the branch; the checkout had been switched to main
- [mistake-pr-before-all-checks.md](mistake-pr-before-all-checks.md): Opened a PR before running openspec validate and the harness tests, and wrote "see CI" instead
- [mistake-assumed-squash-merge.md](mistake-assumed-squash-merge.md): Wrote that a PR was squash-merged without checking; the repo only allows merge commits
