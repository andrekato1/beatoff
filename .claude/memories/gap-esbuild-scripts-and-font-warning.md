---
type: gap
date: 2026-11-27
author: andrekato1
summary: "esbuild's install scripts don't run, and the build warns about a font"
---

- **What:** npm doesn't run install scripts it hasn't been told to allow. `npm install-scripts ls` lists three versions of esbuild (0.18.20, 0.25.12, 0.28.2) whose postinstall is skipped. Lint, typecheck, tests and build pass anyway. `npm run build` also warns that it can't find font override values for `Big Shoulders`.
- **Risk:** A tool that needs esbuild's native binary fails later, or the heading font shifts the layout while it loads.
- **To close:** Decide whether to allow esbuild with `npm install-scripts approve esbuild`, and look into the font fallback.
