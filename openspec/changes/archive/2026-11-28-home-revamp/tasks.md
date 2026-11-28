# Tasks

- [x] 1. Update `web/scripts/sample-data.ts` with shorter, generic edition themes.
- [x] 2. Update `web/src/components/PageTransition.tsx` and `PageTransition.test.tsx` to display the centered destination page title during transitions at 100% test coverage.
- [x] 3. Update `web/src/app/editions/[slug]/vote/Ballot.tsx` and `Ballot.test.tsx` so comments default to anonymous with an opt-in "Show my name on this comment" checkbox at 100% test coverage.
- [x] 4. Add `getPastEntries()` to `web/src/lib/data.ts` (and tests in `data.test.ts`) and pure helpers (`shuffleItems`, `applyPhasePreview`) in `web/src/lib/home-preview.ts` with 100% test coverage.
- [x] 5. Build `web/src/components/home/PastReel.tsx` (randomized TikTok/Reels-style vertical scroll-snap video feed) and `web/src/components/home/PhasePreviewBar.tsx` (dev-only phase switcher), with 100% test coverage.
- [x] 6. Update `web/src/app/page.tsx` and `page.test.tsx` to remove the redundant hero strip, render phase-specific spotlight layouts for all stages (`announced`, `submissions`, `review`, `voting`, `tallying`, `results`), wire `PastReel` and dev-only phase preview, and maintain 100% test coverage.
- [x] 7. Run `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm run test:coverage` and `npm run build` in `web/`, plus `openspec validate --all --strict` and `node --test ".github/scripts/*.test.mjs" ".claude/hooks/*.test.mjs"` from the root.
- [x] 8. Archive this change (`/opsx:archive`) before merging the PR.
