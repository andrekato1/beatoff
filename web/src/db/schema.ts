import { sql } from "drizzle-orm";
import {
  boolean,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  real,
  text,
  timestamp,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";

const id = () =>
  text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID());
const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const ts = (name: string) => timestamp(name, { withTimezone: true });

export const siteRole = pgEnum("site_role", ["owner", "organizer", "member"]);
export const entryStatus = pgEnum("entry_status", ["active", "hidden", "disqualified"]);
export const resultSource = pgEnum("result_source", ["computed", "manual"]);

/** A Discord account that has signed in. Keyed on the Discord user ID, never the username. */
export const users = pgTable("users", {
  id: id(),
  discordId: text("discord_id").notNull().unique(),
  username: text("username").notNull(),
  displayName: text("display_name").notNull(),
  /** Discord avatar hash, refreshed on every sign-in. Null means the default avatar. */
  avatar: text("avatar"),
  siteRole: siteRole("site_role").notNull().default("member"),
  /** Whether the user was a member of the JLR server at their last sign-in. */
  isGuildMember: boolean("is_guild_member").notNull().default(false),
  createdAt: createdAt(),
  lastLoginAt: ts("last_login_at"),
});

export const sessions = pgTable(
  "sessions",
  {
    /** SHA-256 of the session token stored in the cookie. */
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: ts("expires_at").notNull(),
  },
  (t) => [index("sessions_user_idx").on(t.userId)],
);

/** A credited name. May be linked to a Discord account, or stay a plain name credit. */
export const people = pgTable("people", {
  id: id(),
  displayName: text("display_name").notNull(),
  userId: text("user_id")
    .unique()
    .references(() => users.id, { onDelete: "set null" }),
  createdAt: createdAt(),
});

export const editions = pgTable("editions", {
  id: id(),
  slug: text("slug").notNull().unique(),
  number: integer("number").notNull(),
  theme: text("theme").notNull(),
  description: text("description").notNull().default(""),
  rules: text("rules").notNull().default(""),
  /** Optional poster artwork URL (site-relative `/posters/...` or `https://...`). */
  posterUrl: text("poster_url"),
  /** Optional title for the edition's poster artwork. */
  posterTitle: text("poster_title"),
  /** Optional credit for the poster artist (e.g. `@kienleese`). */
  posterArtist: text("poster_artist"),
  /** Optional `https://` link to the poster artist's profile. */
  posterArtistUrl: text("poster_artist_url"),
  announcedAt: ts("announced_at"),
  submissionsOpenAt: ts("submissions_open_at"),
  submissionsCloseAt: ts("submissions_close_at"),
  votingOpenAt: ts("voting_open_at"),
  votingCloseAt: ts("voting_close_at"),
  resultsPublishedAt: ts("results_published_at"),
  exemptRoles: text("exempt_roles")
    .array()
    .notNull()
    .default(sql`ARRAY['vocals','drums']::text[]`),
  /** Optional community/server label for unofficial or partner-server editions (e.g. `Rat Cave`). Null for official JLR editions. */
  community: text("community"),
  /** Past editions entered by hand: placements are typed in, not computed. */
  isArchiveImport: boolean("is_archive_import").notNull().default(false),
  createdAt: createdAt(),
});

export const criteria = pgTable("criteria", {
  id: id(),
  editionId: text("edition_id")
    .notNull()
    .references(() => editions.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  position: integer("position").notNull().default(0),
  /** Positive multiplier for weighted overall averages (defaults to 1). */
  weight: real("weight").notNull().default(1),
});

export const entries = pgTable(
  "entries",
  {
    id: id(),
    editionId: text("edition_id")
      .notNull()
      .references(() => editions.id, { onDelete: "cascade" }),
    teamName: text("team_name").notNull(),
    title: text("title").notNull(),
    description: text("description").notNull().default(""),
    notes: text("notes").notNull().default(""),
    youtubeId: text("youtube_id").notNull(),
    ytTitle: text("yt_title"),
    ytChannel: text("yt_channel"),
    ytThumbnail: text("yt_thumbnail"),
    /** False when YouTube refused the embed check; the page then shows a plain link. */
    embeddable: boolean("embeddable").notNull().default(true),
    status: entryStatus("status").notNull().default("active"),
    captainUserId: text("captain_user_id").references(() => users.id, { onDelete: "set null" }),
    createdAt: createdAt(),
    updatedAt: ts("updated_at").notNull().defaultNow(),
  },
  (t) => [index("entries_edition_idx").on(t.editionId)],
);

export const entryMembers = pgTable(
  "entry_members",
  {
    id: id(),
    entryId: text("entry_id")
      .notNull()
      .references(() => entries.id, { onDelete: "cascade" }),
    personId: text("person_id")
      .notNull()
      .references(() => people.id, { onDelete: "cascade" }),
    roles: text("roles")
      .array()
      .notNull()
      .default(sql`ARRAY[]::text[]`),
    conflictApprovedBy: text("conflict_approved_by").references(() => users.id, { onDelete: "set null" }),
    /** Keeps teams in the order members were added (captain first). */
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("entry_members_entry_person_idx").on(t.entryId, t.personId)],
);

export const invites = pgTable("invites", {
  token: text("token").primaryKey(),
  entryId: text("entry_id")
    .notNull()
    .references(() => entries.id, { onDelete: "cascade" }),
  createdBy: text("created_by").references(() => users.id, { onDelete: "set null" }),
  expiresAt: ts("expires_at").notNull(),
});

export const ballots = pgTable(
  "ballots",
  {
    id: id(),
    editionId: text("edition_id")
      .notNull()
      .references(() => editions.id, { onDelete: "cascade" }),
    voterUserId: text("voter_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    /** Null while the ballot is a draft. Only submitted ballots count. */
    submittedAt: ts("submitted_at"),
    updatedAt: ts("updated_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("ballots_edition_voter_idx").on(t.editionId, t.voterUserId)],
);

export const scores = pgTable(
  "scores",
  {
    ballotId: text("ballot_id")
      .notNull()
      .references(() => ballots.id, { onDelete: "cascade" }),
    entryId: text("entry_id")
      .notNull()
      .references(() => entries.id, { onDelete: "cascade" }),
    criterionId: text("criterion_id")
      .notNull()
      .references(() => criteria.id, { onDelete: "cascade" }),
    value: integer("value").notNull(),
  },
  (t) => [primaryKey({ columns: [t.ballotId, t.entryId, t.criterionId] })],
);

export const comments = pgTable(
  "comments",
  {
    ballotId: text("ballot_id")
      .notNull()
      .references(() => ballots.id, { onDelete: "cascade" }),
    entryId: text("entry_id")
      .notNull()
      .references(() => entries.id, { onDelete: "cascade" }),
    body: text("body").notNull(),
    anonymous: boolean("anonymous").notNull().default(false),
    hiddenBy: text("hidden_by").references(() => users.id, { onDelete: "set null" }),
  },
  (t) => [primaryKey({ columns: [t.ballotId, t.entryId] })],
);

/** Historical comments imported for archive editions (anonymous or attributed, e.g. JoseLuRu). */
export const archiveComments = pgTable(
  "archive_comments",
  {
    id: id(),
    entryId: text("entry_id")
      .notNull()
      .references(() => entries.id, { onDelete: "cascade" }),
    body: text("body").notNull(),
    author: text("author"),
    position: integer("position").notNull().default(0),
    hiddenBy: text("hidden_by").references(() => users.id, { onDelete: "set null" }),
  },
  (t) => [index("archive_comments_entry_idx").on(t.entryId)],
);

/** Frozen at publish time (computed) or typed in (manual, archive editions). */
export const results = pgTable(
  "results",
  {
    editionId: text("edition_id")
      .notNull()
      .references(() => editions.id, { onDelete: "cascade" }),
    entryId: text("entry_id")
      .notNull()
      .references(() => entries.id, { onDelete: "cascade" }),
    placement: integer("placement").notNull(),
    overall: real("overall"),
    /** criterionId -> average score */
    criterionScores: jsonb("criterion_scores").$type<Record<string, number>>().notNull().default({}),
    source: resultSource("source").notNull(),
  },
  (t) => [primaryKey({ columns: [t.editionId, t.entryId] })],
);

export const awards = pgTable("awards", {
  id: id(),
  editionId: text("edition_id")
    .notNull()
    .references(() => editions.id, { onDelete: "cascade" }),
  label: text("label").notNull(),
  criterionId: text("criterion_id").references(() => criteria.id, { onDelete: "set null" }),
  entryId: text("entry_id")
    .notNull()
    .references(() => entries.id, { onDelete: "cascade" }),
  score: real("score"),
});

export const auditLog = pgTable(
  "audit_log",
  {
    id: id(),
    actorUserId: text("actor_user_id").references(() => users.id, { onDelete: "set null" }),
    action: text("action").notNull(),
    targetType: text("target_type").notNull(),
    targetId: text("target_id"),
    before: jsonb("before"),
    after: jsonb("after"),
    at: createdAt(),
  },
  (t) => [index("audit_log_at_idx").on(t.at)],
);

export type User = typeof users.$inferSelect;
export type Edition = typeof editions.$inferSelect;
export type Entry = typeof entries.$inferSelect;
export type Criterion = typeof criteria.$inferSelect;
export type Person = typeof people.$inferSelect;
