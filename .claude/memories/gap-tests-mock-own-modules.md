---
type: gap
date: 2026-11-27
author: andrekato1
summary: "A few tests mock the app's own modules, which can drift"
---

- **What:** A few tests partly mock `@/lib/data` or `./results` to reach defensive branches a real database can't produce, such as an entry whose edition has disappeared.
- **Risk:** Those mocks drift from the real code and keep passing after the real behaviour changes.
- **To close:** Replace the mocks with real database states where possible, when touching those files.
