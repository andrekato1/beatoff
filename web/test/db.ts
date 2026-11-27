/**
 * An in-memory PGlite database with the real migrations, installed as the app's shared
 * handle so `getDb()` returns it. Import this first in any test that touches the database.
 * Every table is emptied before each test.
 */
import { PGlite } from "@electric-sql/pglite";
import { asc, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { beforeEach } from "vitest";
import { MIGRATIONS_DIR, type DB } from "@/db/client";
import * as schema from "@/db/schema";
import { SESSION_COOKIE, createSession } from "@/lib/auth";
import type { Phase } from "@/lib/phase";
import { cookieJar } from "./next";

async function open(): Promise<DB> {
  const db = drizzle({ client: new PGlite(), schema });
  await migrate(db, { migrationsFolder: MIGRATIONS_DIR });
  return db as unknown as DB;
}

const g = globalThis as unknown as { __beatoffDb?: Promise<DB> };
g.__beatoffDb = open();

/** The test database. */
export const testDb = () => g.__beatoffDb!;

beforeEach(async () => {
  const db = await testDb();
  await db.execute(sql`TRUNCATE users, sessions, people, editions, criteria, entries, entry_members, invites,
    ballots, scores, comments, results, awards, audit_log CASCADE`);
});

let seq = 0;
const next = () => ++seq;

/** Inserts a guild-member user with a unique numeric Discord ID. */
export async function makeUser(over: Partial<typeof schema.users.$inferInsert> = {}) {
  const n = next();
  const [u] = await (await testDb())
    .insert(schema.users)
    .values({
      discordId: String(100000000000000000n + BigInt(n)),
      username: `user${n}`,
      displayName: `User ${n}`,
      isGuildMember: true,
      ...over,
    })
    .returning();
  return u;
}

/** Inserts a person credit, optionally linked to a user. */
export async function makePerson(over: Partial<typeof schema.people.$inferInsert> = {}) {
  const [p] = await (await testDb())
    .insert(schema.people)
    .values({ displayName: `Person ${next()}`, ...over })
    .returning();
  return p;
}

const HOUR = 3600 * 1000;
const at = (hours: number) => new Date(Date.now() + hours * HOUR);

/** Edition dates that put it in the given phase right now. */
export function datesFor(phase: Phase) {
  // announced, submissions open, submissions close, voting open, voting close, results published (hours from now)
  const offsets: Record<Phase, (number | null)[]> = {
    draft: [null, null, null, null, null, null],
    announced: [-5, 24, 48, 72, 96, null],
    submissions: [-5, -4, 48, 72, 96, null],
    review: [-5, -4, -3, 72, 96, null],
    voting: [-5, -4, -3, -2, 96, null],
    tallying: [-5, -4, -3, -2, -1, null],
    results: [-5, -4, -3, -2, -1, -0.5],
  };
  const [announcedAt, submissionsOpenAt, submissionsCloseAt, votingOpenAt, votingCloseAt, resultsPublishedAt] =
    offsets[phase].map((h) => (h === null ? null : at(h)));
  return { announcedAt, submissionsOpenAt, submissionsCloseAt, votingOpenAt, votingCloseAt, resultsPublishedAt };
}

/** Inserts an edition in the given phase. */
export async function makeEdition(
  phase: Phase = "submissions",
  over: Partial<typeof schema.editions.$inferInsert> = {},
) {
  const n = next();
  const [e] = await (await testDb())
    .insert(schema.editions)
    .values({ number: n, slug: `beatoff-${n}`, theme: `Theme ${n}`, ...datesFor(phase), ...over })
    .returning();
  return e;
}

/** Inserts a criterion. */
export async function makeCriterion(editionId: string, over: Partial<typeof schema.criteria.$inferInsert> = {}) {
  const [c] = await (await testDb())
    .insert(schema.criteria)
    .values({ editionId, name: `Criterion ${next()}`, ...over })
    .returning();
  return c;
}

/** Inserts an active entry. */
export async function makeEntry(editionId: string, over: Partial<typeof schema.entries.$inferInsert> = {}) {
  const n = next();
  const [e] = await (await testDb())
    .insert(schema.entries)
    .values({ editionId, teamName: `Team ${n}`, title: `Song ${n}`, youtubeId: "dQw4w9WgXcQ", ...over })
    .returning();
  return e;
}

/** Puts a person on an entry's team. */
export async function addMember(
  entryId: string,
  personId: string,
  over: Partial<typeof schema.entryMembers.$inferInsert> = {},
) {
  const [m] = await (await testDb())
    .insert(schema.entryMembers)
    .values({ entryId, personId, ...over })
    .returning();
  return m;
}

/** Inserts a ballot with the given scores. Submitted unless `submitted` is false. */
export async function makeBallot(
  editionId: string,
  voterUserId: string,
  scores: { entryId: string; criterionId: string; value: number }[] = [],
  submitted = true,
) {
  const db = await testDb();
  const [b] = await db
    .insert(schema.ballots)
    .values({ editionId, voterUserId, submittedAt: submitted ? new Date() : null })
    .returning();
  if (scores.length) await db.insert(schema.scores).values(scores.map((s) => ({ ...s, ballotId: b.id })));
  return b;
}

/** Signs the user in for the current fake request, and returns the session token. */
export async function signIn(user: { id: string }) {
  const { token } = await createSession(user.id);
  cookieJar.set(SESSION_COOKIE, { name: SESSION_COOKIE, value: token });
  return token;
}

/** Every audit row, oldest first. */
export async function auditRows() {
  const db = await testDb();
  return db.select().from(schema.auditLog).orderBy(asc(schema.auditLog.at), asc(schema.auditLog.id));
}

export { schema };
