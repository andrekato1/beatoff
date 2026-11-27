import { NextResponse, type NextRequest } from "next/server";
import { createSession, discordConfigured, safeNext, SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth";
import { upsertUserFromDiscord } from "@/lib/users";

type DiscordUser = { id: string; username: string; global_name: string | null; avatar: string | null };

/** Finishes Discord sign-in: exchanges the code, reads the profile and server membership. */
export async function GET(req: NextRequest) {
  const fail = (reason: string) => NextResponse.redirect(new URL(`/signin?error=${reason}`, req.url));
  // Checked again here, so sign-in can't finish in production without the server check.
  if (!discordConfigured()) return fail("not-configured");

  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const expected = req.cookies.get("beatoff_oauth_state")?.value;
  if (!code || !state || !expected || state !== expected) return fail("state");

  // An unset or empty APP_URL falls back to the address the request came in on.
  const appUrl = process.env.APP_URL || req.nextUrl.origin;
  const tokenRes = await fetch("https://discord.com/api/oauth2/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.DISCORD_CLIENT_ID!,
      client_secret: process.env.DISCORD_CLIENT_SECRET!,
      grant_type: "authorization_code",
      code,
      redirect_uri: `${appUrl}/auth/callback`,
    }),
  });
  if (!tokenRes.ok) return fail("token");
  const { access_token } = (await tokenRes.json()) as { access_token: string };
  const auth = { Authorization: `Bearer ${access_token}` };

  const meRes = await fetch("https://discord.com/api/users/@me", { headers: auth });
  if (!meRes.ok) return fail("profile");
  const me = (await meRes.json()) as DiscordUser;

  // Server membership decides who can vote. Without a configured server, everyone counts.
  let isGuildMember = true;
  const guildId = process.env.DISCORD_GUILD_ID;
  if (guildId) {
    const memberRes = await fetch(`https://discord.com/api/users/@me/guilds/${guildId}/member`, { headers: auth });
    isGuildMember = memberRes.ok;
  }

  const userId = await upsertUserFromDiscord({
    discordId: me.id,
    username: me.username,
    displayName: me.global_name ?? me.username,
    avatar: me.avatar,
    isGuildMember,
  });

  const { token, expiresAt } = await createSession(userId);
  const next = safeNext(req.cookies.get("beatoff_oauth_next")?.value);
  const res = NextResponse.redirect(new URL(next, req.url));
  res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions(expiresAt));
  res.cookies.delete("beatoff_oauth_state");
  res.cookies.delete("beatoff_oauth_next");
  return res;
}
