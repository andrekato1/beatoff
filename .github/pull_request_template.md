## What and why

<!-- What this PR changes and why. Link the issue or Discord thread if there is one. -->

## How to check it

<!-- Steps a reviewer can follow on the Vercel preview or locally. Which seeded user to sign in as, if it matters. -->

## Checklist

- [ ] Branch is up to date with `main` (merged `origin/main`, not rebased)
- [ ] `npm run lint`, `npm run typecheck`, `npm test` and `npm run build` pass in `web/`
- [ ] Rule changes come with tests in `src/lib/rules.test.ts`
- [ ] Schema changes come with a generated migration (`npm run db:generate`)
- [ ] `docs/features/` updated for any feature added or changed
- [ ] `infra/state.json` updated if any Vercel, Neon, Discord or GitHub setting changed
- [ ] New environment variables added to `web/.env.example` (no real values)
- [ ] Claude mistakes from this work logged in `docs/claude-mistakes.md`
