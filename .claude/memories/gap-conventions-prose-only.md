---
type: gap
date: 2026-11-27
author: andrekato1
summary: "Some CLAUDE.md conventions are prose only; the server action pattern and user-facing text matter most"
---

- **What:** Lint and Prettier check most of the conventions in CLAUDE.md. Some are still prose only: where tests and styles go, testing a changed rule, committing migrations and never hand-editing `drizzle/`. The two that matter most are:
  - The server action pattern: an auth guard first, Zod `safeParse`, `audit(...)` on organizer changes, and a redirect instead of a throw.
  - User-facing text: plain, short sentences in sentence case. ESLint also can't tell whether a JSDoc comment is accurate.
- **Risk:** an action that skips the auth guard or the audit call passes CI. Tests catch it only if someone wrote a test for that case.
- **To close:** a custom ESLint rule or a test that walks every exported function in `actions.ts` files and checks it calls a `require*()` guard (and `audit` for organizer actions).
