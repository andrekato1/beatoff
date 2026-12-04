---
type: gap
date: 2026-12-03
author: andrekato1
summary: "Nothing tells anyone when the live site is down"
---

- **What:** No uptime check watches production. A Vercel deploy counts as successful as long as it builds, even if every page then fails.
- **Risk:** The site can stay down unnoticed. It returned a 500 on every page from 2026-11-30 and was found by chance on 2026-12-03.
- **To close:** Add a free check that loads the home page on a schedule and opens an issue or messages someone when it fails. A scheduled GitHub Actions workflow would need no new service.
