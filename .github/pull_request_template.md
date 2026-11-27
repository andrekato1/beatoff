<!--
Title: "[TAG] Summary", with a tag from .github/commit-tags.txt. The title becomes the commit message on main.
Fill in every section. If a section doesn't apply, write "None." Don't delete it.
-->

# Intention

<!-- What this PR sets out to do and why, in a few sentences. The problem first, then the change. Link the issue or Discord thread if there is one. -->

# Changes

<!-- The main changes, one bullet each, with the files or areas they touch. -->

-

# Verification

<!--
What was checked before opening this PR, and what came out. Only list what was actually run or looked at.
- Commands and their results, e.g. "npm run test:coverage: 42 tests pass, lines 7% → 15%".
- Manual checks: where (locally or the Vercel preview), as which seeded user, which pages, what you saw.
- Anything measured: timings, query counts, bundle size, before → after.
- What was NOT checked, and why.
-->

-

# Manual change set

<!--
Changes outside this repo that this PR depends on or needs: Vercel environment variables, Neon migrations,
Discord app settings, GitHub settings, DNS. For each: what exactly, who applies it, and whether it's already applied.
Update infra/state.json in this PR to match. Write "None." if there are none.
-->

None.

# Merge notes

<!--
Anything about when or how to merge. Write "None." if it can be merged any time once approved. For example:
- "The owner applied the manual change set before opening this PR. Merge it immediately after it's approved,
  and don't merge any other PR into main in the meantime."
- "Merge after #12. This builds on its schema change."
- "After merging, run `npm run db:migrate` against Neon."
-->

None.

# Checklist

- [ ] Title starts with a tag, like `[FIX] Summary`
- [ ] Branch is up to date with `main` (merged `origin/main`, not rebased)
- [ ] `npm run lint`, `npm run typecheck`, `npm run test:coverage` and `npm run build` pass in `web/`
- [ ] Every file added or changed here is fully covered by tests, and the raised thresholds in `vitest.config.ts` are committed
- [ ] Schema changes come with a generated migration (`npm run db:generate`)
- [ ] OpenSpec change archived on this branch (`/opsx:archive`), so `openspec/specs/` matches what this PR does
- [ ] `docs/project-memory.md` updated with any new lasting facts or decisions
- [ ] `infra/state.json` updated if any outside setting changed
- [ ] New environment variables added to `web/.env.example` (no real values)
- [ ] Claude mistakes from this work logged in `docs/claude-mistakes.md`
