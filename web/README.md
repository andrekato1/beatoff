# Beatoff web app

The site for Beatoff, the JLR Discord community's music-making event. The rules it implements are specified in [../openspec/specs/](../openspec/specs/).

## Run it locally

You don't need any accounts. Without a `DATABASE_URL`, the app uses a built-in local database (PGlite) stored in `.data/`.

```powershell
cd web
npm install
copy .env.example .env.local
npm run db:seed
npm run dev
```

Then open http://localhost:3000. While `DEV_LOGIN=true`, the sign-in page lists the sample users, so you can try every role:

| Sample user | Role | What it's for |
|---|---|---|
| Sam (owner) | owner | Organizer area, including managing organizers |
| Mio | organizer | Organizer area without owner tools |
| Kaede, Ruu, Hiro… | members | Submitting, joining teams, voting |
| Newcomer | not in the server | Checking that non-members can't vote |

The seed creates:
- **Beatoff #1**, a typed-in archive edition.
- **Beatoff #3**, with results computed from real ballots.
- **Beatoff #4**, with voting open. Kaede plays guitar on two of its teams, so the conflict check has something to flag.

Run `npm run db:seed` again at any time to start over. It refuses to run when `DATABASE_URL` is set.

## Checks

```powershell
npm test
```

The tests cover every file in `src/`. They sit next to the code as `*.test.ts(x)`. Shared helpers are in `test/`, which doesn't count toward coverage:

- **Imports:** import the helpers in `test/` with the `@test/` alias, like `@test/db`, and app code with `@/`. Lint rejects `../` imports.
- **Database:** import `@test/db` first. It gives each test file an in-memory PGlite database with the real migrations, empties every table before each test, and has factories (`makeUser`, `makeEdition`, `makeEntry` and so on) and `signIn(user)`. Don't mock Drizzle.
- **Next.js:** `test/setup.ts` runs before every file. It stubs `server-only`, `cookies()` and `revalidatePath`, and makes `redirect()` and `notFound()` throw. Use `redirectOf()` and `parseRedirect()` from `test/next.ts` to check where an action or page redirected.
- **Pages and layouts:** `renderPage()` from `test/render.ts` renders a server component to HTML, async components included, and returns Testing Library queries for it. `formActions()` finds the server actions bound to its forms.
- **Client components:** start the file with `// @vitest-environment jsdom` and use Testing Library. Call `cleanup()` after each test.
- **YouTube:** `stubOEmbed()` from `test/youtube.ts` fakes the video lookup.

```powershell
npm run test:coverage
```

This runs the tests and prints coverage for every file in `src/`. CI runs it and fails if coverage drops below the thresholds in `vitest.config.ts`. Coverage is at 100%, and the thresholds are too, so every new line needs a test.

```powershell
npm run typecheck
```

```powershell
npm run lint
```

```powershell
npm run format
```

Prettier formats the code. CI runs `npm run format:check`, which fails on any file Prettier would change.

## Going live

The whole setup fits in free tiers. The only cost is the domain.

1. **Discord app.** Go to https://discord.com/developers/applications and choose **New Application**.
   - Under **OAuth2**, copy the Client ID and Client Secret.
   - Add the redirect `https://<your-domain>/auth/callback`. For local testing with real Discord, also add `http://localhost:3000/auth/callback`.
2. **JLR server ID.** In Discord, turn on Developer Mode (User Settings → Advanced). Then right-click the server and choose **Copy Server ID**.
3. **Your owner ID.** Right-click your own name and choose **Copy User ID**.
4. **Database.** Create a free project at https://neon.com. Copy its **pooled** connection string for Vercel, and its **direct** one (pooling off) for migrations.
5. **Hosting.** Import the repository at https://vercel.com, set the **Root Directory** to `web`, and set the Node.js version to 24.x to match CI. Then, under Settings → Environment Variables, add the variables below. Tick **Production only**, so previews never use the production database, and mark the secrets **Sensitive**. Redeploy afterwards so they take effect.

   | Variable | Value |
   |---|---|
   | `DATABASE_URL` | Neon pooled connection string |
   | `APP_URL` | `https://<your-domain>`. A trailing slash is ignored. |
   | `DISCORD_CLIENT_ID` / `DISCORD_CLIENT_SECRET` | From step 1 |
   | `DISCORD_GUILD_ID` | The JLR server ID. Required: without it, Discord sign-in stays off in production. |
   | `OWNER_DISCORD_IDS` | Your Discord user ID (comma-separate several) |

   Leave `DEV_LOGIN` unset in production. It's ignored there anyway.
6. **Migrations.** Run them against Neon once, then again after any schema change. In PowerShell, from `web/`, with the direct connection string:

   ```powershell
   $env:DATABASE_URL = "<neon direct connection string>"; npm run db:migrate
   ```

   Then clear it with `Remove-Item Env:DATABASE_URL`, or close the terminal. Until then, everything run there, `npm run dev` and `db:seed` included, uses the production database.
7. **Check sign-in.** If Discord refuses the sign-in, look at the redirect the site sends: `curl.exe -s -o NUL -w "%{redirect_url}" https://<your-domain>/auth/discord`. Its `redirect_uri` must match the Discord app's redirect exactly.

## How it's built

- **Framework:** Next.js 16 (App Router, server actions), rendered per request. Cache Components is deliberately left off; see `next.config.ts`.
- **Database:** Drizzle ORM on Postgres. That's Neon in production and PGlite locally. The schema is in `src/db/schema.ts`, and migrations are in `drizzle/`. Change the schema, then run `npm run db:generate`.
- **Sign-in:** Discord OAuth written by hand in `src/app/auth/*`, with database sessions in an httpOnly cookie. It asks for `identify`, plus `guilds.members.read` when `DISCORD_GUILD_ID` is set. Server membership is checked at each sign-in.
- **Rules:** pure functions in `src/lib/phase.ts`, `results.ts` and `conflicts.ts`, with tests in `rules.test.ts`.
- **Organizer actions:** everything is in `src/app/organize/actions.ts`, and every change is written to the audit log.
- **Look:** a placeholder ported from version A of the mockups (`../design/mockups`) into `src/app/globals.css`, with app-specific styles in `app.css`. It isn't the final design: the frontend revamp may replace it entirely.
