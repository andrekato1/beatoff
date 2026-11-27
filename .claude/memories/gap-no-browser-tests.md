---
type: gap
date: 2026-11-27
author: andrekato1
summary: "Coverage is 100% but unit tests only; nothing runs in a real browser"
---

- **What:** Coverage is 100%, but it's unit tests only. Pages are rendered to HTML in tests, and nothing clicks through the real app. The new error messages, such as "That entry no longer exists." and "Pick a real date and time for submissions close.", were never seen in a browser.
- **Risk:** Something that passes its unit tests is broken in the real page: a layout, a client-side interaction, a redirect.
- **To close:** Check flows on a Vercel preview once it exists. Consider a small Playwright suite later.
