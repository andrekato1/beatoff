---
type: decision
date: 2026-11-27
author: andrekato1
summary: "Prettier (width 120) and ESLint rules check the code conventions in CI, not just CLAUDE.md prose"
---

The code conventions in CLAUDE.md are checked by tools in CI. Formatting is Prettier with `printWidth` 120 (`web/.prettierrc.json`), and `npm run format:check` runs next to lint. ESLint (`web/eslint.config.mjs`) adds:

- `no-restricted-imports`: no `../` imports, so code uses `@/` (src) and `@test/` (web/test).
- `jsdoc/require-jsdoc`: doc comments on exported functions. It skips tests and `page.tsx`, `layout.tsx` and `route.ts`.
- `eqeqeq`.
- `@typescript-eslint/consistent-type-imports`, which still allows `typeof import()`.

`eslint-config-prettier` comes last in the config, so the two tools never fight.

**Why:**
- A deterministic check gives Claude and people faster, surer feedback than prose rules.
- Width 120 made the smallest one-time reformat: about 1,460 lines changed in 57 files. Width 80 would have changed about 6,700 lines, and 100 about 3,300. The existing code had no consistent line width.
- The JSDoc fixer is off, so `eslint --fix` can't fill the rule with empty stubs.
- Next.js convention files are skipped because the framework already says what their exports are.
- The `@test/` alias was added because the test helpers live outside `src`, where `@/` can't reach them.
