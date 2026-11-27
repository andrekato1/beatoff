---
type: decision
date: 2026-11-23
author: andrekato1
summary: "Discord sign-in is written by hand, not with Auth.js"
---

Discord OAuth is written by hand, in `web/src/app/auth/*`.

**Why:** Auth.js support for Next 16 was still in beta.
