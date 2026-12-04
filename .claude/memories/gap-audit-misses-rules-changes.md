---
type: gap
date: 2026-12-03
author: andrekato1
summary: "The audit log doesn't record changes to an edition's rules or brief"
---

- **What:** `updateEdition` in `web/src/app/organize/actions.ts` logs the theme, poster, dates and exempt roles, but leaves `rules` and `description` out of the before and after values. The organizer-tools spec ("Audit log") asks for both.
- **Risk:** Rules can change in the middle of an edition, and nobody can tell what they said before.
- **To close:** Add `rules` and `description` to both sides of that `audit(...)` call, with a test.
