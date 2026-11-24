import { NextResponse, type NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { createSession, devLoginEnabled, safeNext, SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth";

/** Development only: sign in as a seeded user without Discord. 404s in production. */
export async function GET(req: NextRequest) {
  if (!devLoginEnabled()) return new NextResponse("Not found", { status: 404 });
  const userId = req.nextUrl.searchParams.get("user");
  if (!userId) return new NextResponse("Missing user", { status: 400 });
  const db = await getDb();
  const [user] = await db.select().from(schema.users).where(eq(schema.users.id, userId));
  if (!user) return new NextResponse("Unknown user", { status: 404 });

  const { token, expiresAt } = await createSession(user.id);
  const res = NextResponse.redirect(new URL(safeNext(req.nextUrl.searchParams.get("next")), req.url));
  res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions(expiresAt));
  return res;
}
