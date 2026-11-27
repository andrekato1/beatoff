import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { and, eq, gt } from "drizzle-orm";
import { getDb, schema } from "@/db";
import type { User } from "@/db/schema";

export const SESSION_COOKIE = "beatoff_session";
const SESSION_DAYS = 30;

const encoder = new TextEncoder();
async function sha256(value: string) {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(value));
  return Buffer.from(digest).toString("hex");
}

/** A random URL-safe token of the given number of bytes. */
export function randomToken(bytes = 32) {
  return Buffer.from(crypto.getRandomValues(new Uint8Array(bytes))).toString("base64url");
}

/** Creates a session row and returns the raw token to put in the cookie. */
export async function createSession(userId: string) {
  const db = await getDb();
  const token = randomToken();
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 3600 * 1000);
  await db.insert(schema.sessions).values({ id: await sha256(token), userId, expiresAt });
  return { token, expiresAt };
}

/** Cookie options for the session cookie, expiring at the given date. */
export const sessionCookieOptions = (expires: Date) => ({
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  expires,
});

/** Deletes the session that belongs to a raw cookie token. */
export async function deleteSession(token: string) {
  const db = await getDb();
  await db.delete(schema.sessions).where(eq(schema.sessions.id, await sha256(token)));
}

/** The signed-in user, or null. Deduplicated per request. */
export const getCurrentUser = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const db = await getDb();
  const rows = await db
    .select({ user: schema.users })
    .from(schema.sessions)
    .innerJoin(schema.users, eq(schema.users.id, schema.sessions.userId))
    .where(and(eq(schema.sessions.id, await sha256(token)), gt(schema.sessions.expiresAt, new Date())))
    .limit(1);
  return rows[0]?.user ?? null;
});

/** The signed-in user; otherwise redirects to sign-in, then back to `next`. */
export async function requireUser(next = "/"): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect(`/signin?next=${encodeURIComponent(next)}`);
  return user;
}

/** Whether the user is an organizer or the owner. */
export const isOrganizer = (u: User | null) => !!u && (u.siteRole === "owner" || u.siteRole === "organizer");

/** The signed-in organizer or owner; redirects anyone else away. */
export async function requireOrganizer(): Promise<User> {
  const user = await requireUser("/organize");
  if (!isOrganizer(user)) redirect("/");
  return user;
}

/** The signed-in owner; redirects anyone else away. */
export async function requireOwner(): Promise<User> {
  const user = await requireUser("/organize");
  if (user.siteRole !== "owner") redirect("/organize");
  return user;
}

/** Discord IDs listed in OWNER_DISCORD_IDS always get the owner role on sign-in. */
export function isConfiguredOwner(discordId: string) {
  return (process.env.OWNER_DISCORD_IDS ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .includes(discordId);
}

/** Whether the local sign-in shortcut is on: DEV_LOGIN=true, never in production. */
export const devLoginEnabled = () => process.env.NODE_ENV !== "production" && process.env.DEV_LOGIN === "true";

/**
 * Whether Discord sign-in can run: needs the client ID and secret, and in production also the
 * server ID, so the membership check is never skipped there.
 */
export const discordConfigured = () =>
  !!process.env.DISCORD_CLIENT_ID &&
  !!process.env.DISCORD_CLIENT_SECRET &&
  (process.env.NODE_ENV !== "production" || !!process.env.DISCORD_GUILD_ID);

/** The site's base URL from APP_URL without trailing slashes; `fallback` when it's unset or empty. */
export function appUrl(fallback = "") {
  return process.env.APP_URL?.replace(/\/+$/, "") || fallback;
}

/** Only same-site paths are allowed as post-login destinations. */
export function safeNext(next: string | null | undefined) {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
}
