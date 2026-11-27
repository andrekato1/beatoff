# Tasks

## 1. Require the server ID in production

- [x] 1.1 In `web/src/lib/auth.ts`, make `discordConfigured()` also require `DISCORD_GUILD_ID` when `NODE_ENV` is `production`, and update its doc comment. Extend the "needs both Discord client settings" test in `src/lib/auth.test.ts` to cover four cases: production with no server ID (false), production with one (true), development with none (true) and test with none (true).
- [x] 1.2 In `web/src/app/auth/callback/route.ts`, return `fail("not-configured")` before anything else when `discordConfigured()` is false. In `route.test.ts`, add two tests:
  - production with no server ID redirects to `/signin?error=not-configured`, calls no Discord endpoint and creates no user;
  - the existing sign-in tests still pass, with the empty server ID treated as development.
- [x] 1.3 In `web/src/app/auth/discord/route.test.ts`, add a test that production with no server ID redirects to `/signin?error=not-configured`. Check that the existing production test, which sets `g1`, still passes.
- [x] 1.4 In `web/src/app/signin/page.tsx`, change the notice to "Discord sign-in isn't set up on this server yet. An organizer needs to add the Discord settings." In `page.test.tsx`, add a test that production with no server ID shows the notice and no "Sign in with Discord" link.
- [x] 1.5 Confirm with a search that `discordConfigured()` is only used by the sign-in page and the two auth routes, so public pages and the archive aren't affected. Confirm that the archive and results page tests still pass unchanged.
- [x] 1.6 Run `npm run test:coverage` in `web/`. Check that `auth.ts`, both routes and the sign-in page stay at 100% on every measure. If the ratchet in `web/vitest.config.ts` changes, commit it.

## 2. Docs

- [x] 2.1 Update the `DISCORD_GUILD_ID` comment in `web/.env.example` to say it's required in production, where sign-in stays off without it, and can be left empty only in development. Update its row in `web/README.md → Going live` to match. Check that both say the same thing.
- [x] 2.2 Write `docs/sign-in.md` from the template in `docs/README.md`. Cover the OAuth flow, the state cookie, the membership check, when sign-in counts as configured, the development login and where each rule lives. Link it from the features table in `docs/README.md`.
- [x] 2.3 Update `.claude/memories/gap-feature-docs-not-written.md` so it no longer counts sign-in as unwritten, and update its index line in `MEMORY.md` if the summary changes. `infra/state.json` needs no change: `DISCORD_GUILD_ID` is already listed.

## 3. Checks

- [x] 3.1 In `web/`, run `npm run lint`, `npm run typecheck`, `npm run test:coverage` and `npm run build`. All four must pass.
- [x] 3.2 From the root, run `openspec validate --all --strict` and `node --test ".github/scripts/*.test.mjs" ".claude/hooks/*.test.mjs"`. Both must pass.

## Workflow follow-up

- Run `/opsx:archive` on the PR branch before the PR is merged, then `openspec validate --all --strict` again.
