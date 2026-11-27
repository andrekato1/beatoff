# Project memory

Facts about this project that everyone's Claude should know, and that the code alone doesn't tell you: what's already set up, what was decided and why, and which accounts and addresses the project uses. Claude reads this file at the start of each session (see [CLAUDE.md](../CLAUDE.md)).

This is the team's shared memory. Claude Code's own memory lives on each person's machine, so nobody else sees it. Anything the whole team should know goes here instead.

**Rules for this file**
- **No secrets.** Never write passwords, API keys, tokens, client secrets or connection strings here. The file is committed, and everyone with repo access can read it (the whole internet, if the repo is public). Write *where* a secret lives ("in Vercel → Environment Variables as `DISCORD_CLIENT_SECRET`"), never its value.
- Only write down a person's own email address or other personal details if they agreed to it. Service addresses, such as a sender address, are fine.
- One fact per bullet, under the right heading. Each starts with the date and who added it: `2026-11-26 (andrekato1):`.
- When a fact stops being true, update or remove its bullet in the same PR as the change. Don't leave stale facts behind.
- Detailed service settings go in [infra/state.json](../infra/state.json) and how the product behaves in [openspec/specs/](../openspec/specs/). Here, write the fact and link to the detail.
- This file uses git's `union` merge driver, so additions from different branches merge without conflicts. Check that the result still reads cleanly after a merge.

## Status

- 2026-11-26 (andrekato1): v1 of the app is built in `web/` but not deployed. The Discord app, Neon database, Vercel project and GitHub repository are all still to be created. See [infra/state.json](../infra/state.json).

## Decisions

- 2026-11-23 (andrekato1): The original product spec was approved with all the recommended defaults. On 2026-11-26 it was split into OpenSpec specs in `openspec/specs/`, and `docs/SPEC.md` was removed (it's in git history).
- 2026-11-23 (andrekato1): The visual direction is mockup A, "concert night" (`design/mockups/`), with Beatoff as the logo and "a JLR community event" as the byline. Mockup B (`design/mockups-b/`, "Ending Credits") was rejected because it felt tied to one edition's theme, and A presents results better.
- 2026-11-23 (andrekato1): Results show the Discord avatars of each team's members.
- 2026-11-23 (andrekato1): Entries are YouTube links only, on purpose, to push members to grow their channels.
- 2026-11-26 (andrekato1): `main` is the only long-lived branch. There's no dev or staging branch: Vercel's per-PR preview deployments fill that role.
- 2026-11-26 (andrekato1): The goal is 100% unit-test coverage. Coverage was about 8% when the goal was set, so CI enforces it as a ratchet (see `web/vitest.config.ts`).
- 2026-11-23 (andrekato1): Hosting is Vercel Hobby, which is free and allowed for non-commercial use like a community event. The database is Neon's free Postgres plan. The expected cost is about $1/month, just the domain.
- 2026-11-23 (andrekato1): Neon instead of Supabase: Supabase's free projects pause after 7 days of low activity, which would take the archive offline between editions. Neon sleeps but wakes on the next request.
- 2026-11-23 (andrekato1): Discord OAuth is written by hand (`web/src/app/auth/*`), because Auth.js support for Next 16 was still in beta.
- 2026-11-23 (andrekato1): Voting isn't blind. Team names show on the ballot, as in past editions.
- 2026-11-27 (andrekato1): Reviews aren't required: authors may merge their own PRs once CI passes. Main-watch no longer checks approvals (`REQUIRED_APPROVALS` is 0 in `.github/workflows/main-watch.yml`).
- 2026-11-27 (andrekato1): The GitHub repo is private, on GitHub Free. GitHub only enforces rulesets on private repos from Pro up, so the rules on `main` (PRs only, green CI, no force-push) hold by agreement. The Claude hook blocks Claude, and the main-watch workflow opens an issue for any push to `main` that skipped them. See [infra/README.md](../infra/README.md#setting-up-github).
- 2026-11-26 (andrekato1): Every change goes through OpenSpec (`/opsx:propose`, `/opsx:apply`, `/opsx:archive`), one change per PR. The CLI is installed globally on each machine, pinned to v2.2.0 when set up.

## Roadmap

- 2026-11-23 (andrekato1): **v1** (built): the full loop for one edition. Discord sign-in, server-membership check, organizer roles, edition setup, submissions with teams, conflict flags, voting, computed results, results and entry pages, archive entry, profiles and the audit log.
- 2026-11-23 (andrekato1): **Next, polish:** an animated results reveal, visual identity and branding, and a Discord webhook that posts phase changes and a results link to the announcements channel. Also OG images, so links shared in Discord look good.
- 2026-11-23 (andrekato1): **Not planned:** file uploads (YouTube only), other languages (English only), blind voting.
- 2026-11-23 (andrekato1): **Still needed from the owner:** the JLR server's guild ID, a Discord application for sign-in, data from past editions (links, teams, placements and rubrics where they exist), and a domain name.

## Services and accounts

<!-- Example: - 2026-12-01 (name): Email is sent through <service> from <sender address>. The API key is in Vercel as `EMAIL_API_KEY`. -->

## Gotchas

- 2026-11-27 (andrekato1): Not yet tested: whether Vercel Hobby deploys teammates' commits from our private repo. Vercel's Git docs say the rule that the commit author must own the Hobby account "only applies to" GitHub organizations and "does not apply to collaborators on personal Git accounts", and our repo is under a personal account. But community threads report teammates' commits being blocked on Hobby with private repos. Test it with one teammate's PR once Vercel is connected, then replace this bullet with the answer. If teammates' commits are blocked: their branches get no preview, and a squash-merged PR keeps its author, so their merged PRs wouldn't reach production either. The options then are Vercel Pro ($20/month, over budget), the owner merging every PR as the commit author (unofficial, works around a limit Vercel sets on purpose), or another host.
