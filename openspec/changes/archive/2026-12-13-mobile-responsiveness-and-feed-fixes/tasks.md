# Tasks

- [x] Fix `ResultsView` mobile scoreboard grid via `--score-cols`, add expanded `.sr-mobile-scores` breakdown, and fix `.undercard` responsive font sizes
- [x] Preserve desktop Home hero poster in the top logo band and move the mobile poster exclusively to the second hero block background, fixing `MAKE SOME NOISE!` mobile fit
- [x] Fix `PastReel` mobile touch-swipe video switching and prevent iframe restarts on partial drags with `inView` hysteresis and same-slide guard, plus unit tests covering 100% of branches
- [x] Fix site-wide mobile responsiveness defects caught across `/`, `/editions/[slug]`, `/organize`, `/organize/team`, `/organize/audit`, and `/organize/export`
- [x] Visually verify across `375×812` and `1280×800` viewports and pass all CI checks (`format:check`, `lint`, `typecheck`, `test:coverage` at 100%, `build`, `openspec validate --all --strict`, and hook/script tests)
