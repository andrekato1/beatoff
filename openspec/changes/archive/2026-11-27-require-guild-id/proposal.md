# Proposal

## Why

When `DISCORD_GUILD_ID` isn't set, sign-in skips the JLR server check, and everyone who signs in counts as a member, so anyone with a Discord account can vote. The spec already says that skipping the check is for development only, but nothing enforces it. A single forgotten variable on Vercel would open voting to everyone, and nothing would warn us. We're about to set Vercel up, so this is the moment to close it.

## What Changes

- **In production, Discord sign-in stays off until the server ID is set.** The sign-in page shows the existing "isn't set up on this server yet" notice instead of the Discord button. Starting sign-in or finishing it (the Discord callback) is refused the same way. No account is created or updated, and no session is started.
- **The rest of the site stays up.** Public pages, the archive and results still work without the server ID. Only sign-in is refused. The app doesn't refuse to start: one missing setting shouldn't take the archive offline.
- **Development is unchanged.** Outside production, an empty server ID still skips the membership check, as it does today.
- **The "not set up" notice gets more general wording.** It names the Discord settings rather than just "the Discord app keys", since the missing value may be the server ID.

Out of scope:
- **Existing sessions.** People who are already signed in keep their sessions and their stored membership. Revoking sessions when the configuration changes isn't part of this change.
- **Preview deployments.** Sign-in on Vercel previews, and the preview database, are separate changes.
- **Other settings.** `APP_URL` and `OWNER_DISCORD_IDS` keep their current behaviour.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `accounts-and-roles`: the requirement "Server membership checked at sign-in" says what happens in production when no server ID is set: sign-in is unavailable, rather than the check being skipped.

## Impact

- **Code:**
  - `web/src/lib/auth.ts`: `discordConfigured()` also requires `DISCORD_GUILD_ID` in production.
  - `web/src/app/auth/callback/route.ts`: refuses with "not configured" when Discord isn't configured.
  - `web/src/app/signin/page.tsx`: the notice's wording.
  - Their tests.
- **Docs:**
  - `web/.env.example` and `web/README.md → Going live`: say the server ID is required in production.
  - A new feature page, `docs/sign-in.md`, for Discord sign-in.
- **Outside the repo:** nothing changes now. When Vercel is set up, the owner must add `DISCORD_GUILD_ID` to Production, or sign-in stays off. `infra/state.json` already lists the variable.
- **Cost:** no new dependencies, services or costs.
- **Database:** no schema change or migration.
