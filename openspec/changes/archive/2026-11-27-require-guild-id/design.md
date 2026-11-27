# Design

## Context

- **Where Discord's configuration is checked:** `discordConfigured()` in `web/src/lib/auth.ts` returns true when `DISCORD_CLIENT_ID` and `DISCORD_CLIENT_SECRET` are set. Two places use it:
  - `web/src/app/signin/page.tsx` shows the Discord button, or the "not set up" notice.
  - `web/src/app/auth/discord/route.ts` redirects to `/signin?error=not-configured` before starting OAuth.
- **The callback doesn't check:** `web/src/app/auth/callback/route.ts` doesn't call `discordConfigured()`. It reads `DISCORD_GUILD_ID` and, when that's empty, sets `isGuildMember = true`.
- **How a missing database is handled:** `web/src/db/client.ts` throws `DATABASE_URL must be set in production.` on first use, not at boot. That's the existing fail-closed pattern.
- **What Vercel sets:** `NODE_ENV` is `production` for both production and preview deployments.

## Goals / Non-Goals

**Goals:**
- In production, no sign-in completes without the server membership check.
- Put the decision in one function, so the page and both routes agree.

**Non-Goals:**
- Validating every environment variable at startup. A Zod schema for all of them is a bigger change; this one covers only the setting that fails open today.
- Changing what happens on Vercel previews. They're production builds, so they also get "not set up" when they have no server ID. That's what previews do today without Discord keys, so nothing gets worse.

## Decisions

### Refuse sign-in, not the whole app

`discordConfigured()` becomes "client ID and secret set, and, in production, a server ID set". Sign-in is then refused with the existing "not configured" path.

**Alternatives considered:**
- **Throw at startup, from `instrumentation.ts` `register()`.** This would take every page down, including the archive, which must stay online. One missing variable shouldn't do that.
- **Throw on first use, like `DATABASE_URL`.** This would send people to an error page in the middle of sign-in, instead of a clear notice.

The friendly notice is the better failure mode for a missing setting that only affects sign-in.

### The callback checks too

`callback/route.ts` starts with `if (!discordConfigured()) return fail("not-configured")`. Without this, someone could reach the callback with a valid `state` cookie if the server ID was removed between the two redirects, or by calling the callback directly. The code after this check can stay as it is. In production it now always has a server ID. In development, an empty one still means "skip the check".

### One function, not a new one

Changing `discordConfigured()` keeps every caller in step with no other edits. A separate `guildCheckRequired()` would mean three call sites to keep in sync. `discordConfigured()` has no other callers that would change meaning.

### Wording

The notice becomes "Discord sign-in isn't set up on this server yet. An organizer needs to add the Discord settings." It's the same notice whichever setting is missing. It doesn't name the variable on a public page.

## Risks / Trade-offs

- **[Risk]** The owner sets up Vercel and forgets `DISCORD_GUILD_ID`. **→** Sign-in shows "not set up", which is the intended loud failure. `web/README.md → Going live` already lists the variable and will say it's required.
- **[Risk]** Existing tests set `NODE_ENV=production` with no server ID. They would now see "not configured". **→** Update those tests to set a server ID, or assert the refusal.
- **[Trade-off]** People already signed in before the server ID went missing keep their sessions and stored membership. That's acceptable: they passed the check, or skipped it in a setup that predates this change. Nothing is deployed yet, so no such sessions exist.

## Migration Plan

Nothing to migrate: no schema change and no deployed environment. When Vercel is set up, set `DISCORD_GUILD_ID` for Production along with the other variables. Rollback is reverting the PR.
