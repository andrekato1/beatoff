import { NextResponse, type NextRequest } from "next/server";
import { discordConfigured, randomToken, safeNext } from "@/lib/auth";

/** Starts Discord sign-in. */
export async function GET(req: NextRequest) {
  if (!discordConfigured()) {
    return NextResponse.redirect(new URL("/signin?error=not-configured", req.url));
  }
  const state = randomToken(16);
  const next = safeNext(req.nextUrl.searchParams.get("next"));
  // An unset or empty APP_URL falls back to the address the request came in on.
  const appUrl = process.env.APP_URL || req.nextUrl.origin;

  const scopes = ["identify"];
  if (process.env.DISCORD_GUILD_ID) scopes.push("guilds.members.read");

  const url = new URL("https://discord.com/oauth2/authorize");
  url.searchParams.set("client_id", process.env.DISCORD_CLIENT_ID!);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("redirect_uri", `${appUrl}/auth/callback`);
  url.searchParams.set("scope", scopes.join(" "));
  url.searchParams.set("state", state);
  url.searchParams.set("prompt", "none");

  const res = NextResponse.redirect(url);
  const cookie = {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 600,
  };
  res.cookies.set("beatoff_oauth_state", state, cookie);
  res.cookies.set("beatoff_oauth_next", next, cookie);
  return res;
}
