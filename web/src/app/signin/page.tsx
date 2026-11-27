import { asc } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { devLoginEnabled, discordConfigured, safeNext } from "@/lib/auth";
import { Avatar } from "@/components/Avatar";

export const metadata = { title: "Sign in" };

const ERRORS: Record<string, string> = {
  state: "That sign-in link expired. Try again.",
  token: "Discord didn't accept the sign-in. Try again.",
  profile: "Couldn't read your Discord profile. Try again.",
  "not-configured": "Discord sign-in isn't set up on this server yet. An organizer needs to add the Discord settings.",
};

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next: rawNext, error } = await searchParams;
  const next = safeNext(rawNext);
  const devUsers = devLoginEnabled()
    ? await (await getDb()).select().from(schema.users).orderBy(asc(schema.users.displayName))
    : [];

  return (
    <main className="page wrap page-narrow">
      <h1 className="page-title">Sign in</h1>
      <p className="page-lede">
        Beatoff uses your Discord account, so your team, votes and history follow you across editions. Voting is open to
        members of the JLR server.
      </p>

      <div style={{ marginTop: 32 }}>
        {error && <p className="notice notice-error">{ERRORS[error] ?? "Sign-in failed. Try again."}</p>}
        {discordConfigured() ? (
          <a className="btn btn-primary" href={`/auth/discord?next=${encodeURIComponent(next)}`}>
            Sign in with Discord
          </a>
        ) : (
          !error && <p className="notice">{ERRORS["not-configured"]}</p>
        )}
      </div>

      {devUsers.length > 0 && (
        <section className="panel" style={{ marginTop: 40 }}>
          <h2 className="panel-title">Development sign-in</h2>
          <p className="muted small" style={{ marginTop: 0 }}>
            Only shown in development (DEV_LOGIN=true). Sign in as a sample user.
          </p>
          <ul className="members">
            {devUsers.map((u) => (
              <li key={u.id}>
                <Avatar person={{ ...u, userId: u.id }} />
                <span className="who">
                  <b>{u.displayName}</b>
                  <span>
                    {u.siteRole}
                    {u.isGuildMember ? "" : ", not in the server"}
                  </span>
                </span>
                {/* A full page load, so the header picks up the new session. */}
                <a className="btn btn-small" href={`/auth/dev?user=${u.id}&next=${encodeURIComponent(next)}`}>
                  Sign in
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
