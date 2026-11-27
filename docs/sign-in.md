# Discord sign-in

**Spec:** [accounts-and-roles](../openspec/specs/accounts-and-roles/spec.md) · **Last updated:** 2026-11-27 by andrekato1

## What it does
People sign in with their Discord account, and that's the only way in. Each sign-in refreshes their name and avatar, and checks whether they're in the JLR server. Only server members can vote. Sessions last 30 days.

## How it works
1. **Sign-in page** (`/signin`). It shows "Sign in with Discord" only when `discordConfigured()` is true. Otherwise it shows "Discord sign-in isn't set up on this server yet." The page passes on `?next=`, after `safeNext()` keeps it to same-site paths. Any `?error=` from a failed attempt shows as a notice.
2. **Start** (`GET /auth/discord`).
   - It redirects to `/signin?error=not-configured` if Discord isn't configured.
   - Otherwise it sets two short-lived (10 minutes), httpOnly cookies: a random `beatoff_oauth_state` and `beatoff_oauth_next`.
   - Then it sends the person to Discord's authorize page. The scope is `identify`, plus `guilds.members.read` when a server ID is set.
   - The redirect URI is `<APP_URL>/auth/callback`. `appUrl()` in `web/src/lib/auth.ts` drops any trailing slashes from `APP_URL`, so `https://x.vercel.app/` works too. If `APP_URL` is empty, it uses the address the request came in on.
3. **Callback** (`GET /auth/callback`).
   - It checks `discordConfigured()` again, so sign-in can't finish in production without the server check.
   - It checks that `state` matches the cookie. Any mismatch fails with `?error=state`.
   - It exchanges the code for a token (`?error=token` on failure) and reads `/users/@me` (`?error=profile` on failure).
   - With a server ID set, it asks Discord for the person's membership of that server. Without one, which is development only, everyone counts as a member.
4. **Account.**
   - `upsertUserFromDiscord()` finds the account by Discord ID, not username, then creates or refreshes it, including the stored membership.
   - IDs listed in `OWNER_DISCORD_IDS` get the owner role.
   - It also makes sure the account has a linked person credit, so it can be added to teams.
5. **Session.**
   - `createSession()` stores the SHA-256 of a random token in `sessions`, and the raw token goes in the httpOnly `beatoff_session` cookie.
   - The cookie is `Secure` in production and lasts 30 days.
   - `getCurrentUser()` looks the token up once per request.
6. **Sign-out** (`POST /auth/signout`). It deletes the session row and the cookie. It accepts POST only, so a link or image can't sign anyone out.

**When sign-in counts as configured:** `discordConfigured()` needs `DISCORD_CLIENT_ID` and `DISCORD_CLIENT_SECRET`. In production (`NODE_ENV=production`) it also needs `DISCORD_GUILD_ID`. Without it, sign-in stays off, but the rest of the site keeps working.

**Development login:** `GET /auth/dev?user=<id>` signs in as a seeded user, with no Discord. It works only when `DEV_LOGIN=true` and the app isn't running in production. Otherwise it returns 404. The sign-in page lists the seeded users when it's on.

## Code
- `web/src/app/signin/page.tsx`: the sign-in page and its error messages.
- `web/src/app/auth/discord/route.ts`: starts OAuth.
- `web/src/app/auth/callback/route.ts`: finishes OAuth, including the membership check.
- `web/src/app/auth/dev/route.ts`: the development login.
- `web/src/app/auth/signout/route.ts`: sign-out.
- `web/src/lib/auth.ts`: sessions, `getCurrentUser()`, the `require*` guards, `discordConfigured()`, `devLoginEnabled()`, `isConfiguredOwner()` and `safeNext()`.
- `web/src/lib/users.ts`: `upsertUserFromDiscord()`.
- `web/src/lib/voting.ts`: refuses a ballot when `isGuildMember` is false.

## Data
- `users`: `discord_id` (unique), `username`, `display_name`, `avatar` (a Discord avatar hash), `site_role`, `is_guild_member` (as of the last sign-in) and `last_login_at`.
- `sessions`: `id` (the SHA-256 of the cookie token), `user_id` and `expires_at`.
- `people`: one linked row per account, created at its first sign-in.

## Tests
- `web/src/lib/auth.test.ts` covers sessions, the guards, owner IDs, the development login, when Discord counts as configured and how `appUrl()` reads `APP_URL`.
- Each route has a `route.test.ts` next to it. The callback tests fake Discord's endpoints with a stubbed `fetch` and use the in-memory PGlite database.
- `web/src/app/signin/page.test.tsx` covers the page.
- **Not covered by tests:** a real round trip to Discord. Sign-in was checked by hand on production on 2026-11-27.

## Decisions and gotchas
- **Written by hand, not with Auth.js:** Auth.js support for Next 16 was still in beta. See `.claude/memories/decision-hand-written-discord-oauth.md`.
- **Membership is only refreshed at sign-in.** Someone who joins the server has to sign out and back in before they can vote.
- **Without a server ID, sign-in is refused in production rather than skipping the check.** It doesn't refuse to start, so the archive stays online (change `require-guild-id`).
- **The redirect must match exactly.** `APP_URL`, the redirect URL registered with the Discord app and the address people use must all agree. Otherwise the state cookie or the redirect check fails. Vercel preview URLs aren't registered, so sign-in doesn't work on previews yet.
- **Vercel runs previews as production.** They need `DISCORD_GUILD_ID` too, and the development login is always off there.
