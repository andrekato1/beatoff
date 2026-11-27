# Beatoff: working rules for Claude

Beatoff is the web app for a music-making event run by the JLR Discord community. Several friends work on it, each with their own Claude. These rules keep everyone's work from stepping on each other.

Read these before starting work:
- [docs/claude-mistakes.md](docs/claude-mistakes.md): mistakes Claude made here before. Don't repeat them.
- [docs/SPEC.md](docs/SPEC.md): what the product does and why.
- [docs/features/](docs/features/README.md): how each feature works and where its code lives.
- [web/README.md](web/README.md): how to run, test and deploy the app.

## Git workflow

`main` is production: Vercel deploys every push to it. Nothing reaches `main` except through a reviewed pull request.

- **Never commit on `main` or push to it.** That includes `git push origin HEAD:main` and force-pushes. A hook in `.claude/settings.json` blocks this. If it fires, you're on the wrong branch. Don't work around it.
- **Work on your own branch:** `<github-username>/<short-topic>`, for example `andrekato1/vote-reminders`. Branch from an up-to-date `origin/main`.
- **Stay in sync with `main`.** At the start of every session, before opening a PR, and whenever a session runs long, run `git fetch origin` and then `git merge origin/main`. Use merge, not rebase: branches are shared and pushed, and rebasing rewrites history other people may have pulled. If the merge conflicts, resolve it and tell the user what you chose. Don't drop someone else's change silently.
- **Small PRs, one topic each.** Keep Claude and tooling changes (`CLAUDE.md`, `.claude/`, `.github/`) in their own PRs, not mixed into feature work.
- **Before opening a PR**, run the same checks CI runs, from `web/`: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`. Fill in the PR template.
- **Only commit, push or open a PR when the user asks.** Never merge a PR yourself. Never touch another person's branch without being asked.
- **Never commit secrets.** `.env*` files are gitignored except `.env.example`. Put new variables in `.env.example` with an empty value and a comment.

## Product constraints (don't change without the owner)

- Infrastructure costs stay well under $10/month. Prefer free tiers. Ask before adding any paid service or new dependency on an external service.
- Sign-in is Discord only.
- Entries are YouTube links only, on purpose.
- The site is English only.
- The archive of past editions must stay online through idle months.

## Code conventions (web/)

The stack is Next.js 16 (App Router, server actions), Drizzle on Postgres (Neon in production, PGlite locally), Zod and Vitest. **This version of Next.js has breaking changes compared with older versions.** Read [web/AGENTS.md](web/AGENTS.md) and the docs in `web/node_modules/next/dist/docs/` before writing Next.js code. `next dev` regenerates `web/AGENTS.md`, so don't edit it.

- **Imports:** use the `@/` alias for anything under `web/src`.
- **Rules are pure functions** in `src/lib/` (`phase.ts`, `results.ts`, `conflicts.ts` and so on), tested in `src/lib/rules.test.ts`. If you change a rule, change or add a test in the same PR.
- **Server actions** follow the pattern in `src/app/organize/actions.ts`:
  - Start with an auth guard (`requireOrganizer()` / `requireOwner()` from `@/lib/auth`).
  - Validate form input with a Zod schema and `safeParse`. On failure, redirect with the first issue's message.
  - Record every organizer change with `audit(...)` from `@/lib/audit`.
  - Report the result by redirecting with an `?ok=` or `?error=` flash message (the `go`/`done` helpers). Don't throw.
- **Database:** the schema lives in `src/db/schema.ts`. After changing it, run `npm run db:generate` and commit the generated migration. Never hand-edit files in `drizzle/`. Never point `db:seed` at a real database.
- **Comments:** give exported functions a one-line `/** ... */` doc comment that says what they do. Add other comments only where the *why* isn't obvious.
- **Formatting:** 2-space indent, double quotes, semicolons, trailing commas. ESLint (`npm run lint`) is the source of truth. Match the style of the file you're in.
- **User-facing text:** plain, short sentences in sentence case, like `"Add the theme."` Error messages tell the person what to do next.
- **Styles:** shared look in `src/app/globals.css`, app-specific styles in `app.css`. The visual direction is mockup A in `design/mockups/`.

## Keeping the docs true

- **Feature docs:** when you add or change a feature, create or update its page in `docs/features/` in the same PR, using the template in that folder's README.
- **Infra:** when you change anything in Vercel, Neon, Discord or GitHub settings, or ask the user to, update `infra/state.json` in the same PR. Record names, IDs, regions and *which* environment variables exist. Never record secret values.
- **Spec:** if a change contradicts `docs/SPEC.md`, stop and ask the user before going ahead. The spec changes only on purpose.

## When you make a mistake

When the user corrects you, or you notice you got something wrong that a rule would have prevented, add an entry to the **end** of [docs/claude-mistakes.md](docs/claude-mistakes.md) in the format shown there, and commit it with the rest of your work. Don't edit or delete other people's entries. If a mistake keeps coming back, suggest turning it into a rule in this file.
