---
type: gotcha
date: 2026-11-27
author: andrekato1
summary: "APP_URL must have no trailing slash, or Discord rejects the sign-in redirect"
---

The sign-in routes build the Discord redirect as `${APP_URL}/auth/callback`. When `APP_URL` ends in a slash, for example `https://beatoff-ten.vercel.app/`, the redirect becomes `...vercel.app//auth/callback`. Discord rejects it because it doesn't exactly match the registered redirect. This happened on the first production setup.

If sign-in fails on a new deploy, check the redirect the site sends:

```powershell
curl.exe -s -o NUL -w "%{redirect_url}" https://<host>/auth/discord
```

The code doesn't strip the slash yet. That would be a small fix in `web/src/app/auth/discord/route.ts` and `callback/route.ts`.
