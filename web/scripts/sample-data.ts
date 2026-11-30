/**
 * The sample data: three editions and 12 sample users. Used by `npm run db:seed` (scripts/seed.ts)
 * locally and by preview builds (scripts/preview-db.ts). It empties every table first.
 */
import { sql } from "drizzle-orm";
import type { DB } from "@/db/client";
import * as s from "@/db/schema";
import { seedDiscordId } from "@/lib/preview-db";
import { computeResults } from "@/lib/results";

const DAY = 24 * 3600 * 1000;
const now = Date.now();
const at = (days: number) => new Date(now + days * DAY);

// Sample YouTube IDs: official, embeddable anime band videos (Bocchi the Rock!, Girls Band Cry,
// MyGO!!!!!, Ave Mujica), so local and preview data looks like the real event.
const VIDEOS = [
  "Yd8kUoB72xU", // Bocchi the Rock! opening, "Seishun Complex"
  "p2augTPjtYM", // Togenashi Togeari, "Hurtful & Painful"
  "EyowWigzhIY", // MyGO!!!!!, "Seitensai"
  "0YNMV7xljD4", // Ave Mujica, "Imprisoned XII"
  "wYmNq-2bLsI", // Togenashi Togeari, "Piercing the dawn of time"
  "lkS9XIzWObc", // Ave Mujica, "The Whole Blue World"
  "8eFicWRSgT8", // Togenashi Togeari, "Answer to Extreme"
  "TuaqYVDguXM", // Togenashi Togeari, "Butterflies that can't fly dream"
];

/** Empties every table, then fills them with the sample data. */
export async function seedSampleData(db: DB) {
  await db.execute(sql`TRUNCATE users, sessions, people, editions, criteria, entries, entry_members, invites,
    ballots, scores, comments, results, awards, audit_log CASCADE`);

  /* ---------- users (fake Discord IDs, default avatars) ---------- */
  const userSpec: [string, string, (typeof s.siteRole.enumValues)[number], boolean][] = [
    ["Sam (owner)", "sam", "owner", true],
    ["Mio", "mio", "organizer", true],
    ["Kaede", "kaede", "member", true],
    ["Ruu", "ruu", "member", true],
    ["Tomás", "tomas", "member", true],
    ["Hiro", "hiro", "member", true],
    ["Mochi", "mochi", "member", true],
    ["Leo", "leo", "member", true],
    ["Santi", "santi", "member", true],
    ["Yume", "yume", "member", true],
    ["Nagi", "nagi", "member", true],
    ["Newcomer (not in server)", "newcomer", "member", false],
  ];
  const users = await db
    .insert(s.users)
    .values(
      userSpec.map(([displayName, username, siteRole, isGuildMember], i) => ({
        discordId: seedDiscordId(i),
        username,
        displayName,
        siteRole,
        isGuildMember,
      })),
    )
    .returning();
  const u = Object.fromEntries(users.map((x) => [x.username, x]));
  const people = await db
    .insert(s.people)
    .values(users.map((x) => ({ displayName: x.displayName.replace(/ \(.*\)$/, ""), userId: x.id })))
    .returning();
  const p = Object.fromEntries(people.map((x, i) => [users[i].username, x]));
  const [ayaka] = await db.insert(s.people).values({ displayName: "Ayaka" }).returning(); // name-only credit

  /* ---------- helpers ---------- */
  async function edition(values: typeof s.editions.$inferInsert, criteria: string[]) {
    const [e] = await db.insert(s.editions).values(values).returning();
    const cs = criteria.length
      ? await db
          .insert(s.criteria)
          .values(criteria.map((name, position) => ({ editionId: e.id, name, position })))
          .returning()
      : [];
    return { e, cs };
  }
  async function entry(
    editionId: string,
    teamName: string,
    title: string,
    video: string,
    members: [string, string[]][],
    captain?: string,
  ) {
    const [en] = await db
      .insert(s.entries)
      .values({
        editionId,
        teamName,
        title,
        description: `${title} by ${teamName}. Sample entry for local development.`,
        notes: "",
        youtubeId: video,
        captainUserId: captain ? u[captain].id : null,
      })
      .returning();
    for (const [who, roles] of members) {
      const person = who === "ayaka" ? ayaka : p[who];
      await db.insert(s.entryMembers).values({ entryId: en.id, personId: person.id, roles });
    }
    return en;
  }

  /* ---------- Beatoff #3: finished, computed from real ballots ---------- */
  const { e: e3, cs: c3 } = await edition(
    {
      slug: "beatoff-3",
      number: 3,
      theme: "Last Train",
      description: "Write the song that plays as the last train pulls out.",
      posterUrl: "/posters/beatoff-4.jpg",
      posterTitle: "After Hours",
      posterArtist: "@kienleese",
      posterArtistUrl: "https://instagram.com/kienleese",
      announcedAt: at(-200),
      submissionsOpenAt: at(-199),
      submissionsCloseAt: at(-170),
      votingOpenAt: at(-168),
      votingCloseAt: at(-160),
    },
    ["Originality", "Execution", "Use of the theme"],
  );
  const e3entries = [
    await entry(
      e3.id,
      "Velvet Capo",
      "Platform 9, 00:47",
      VIDEOS[0],
      [
        ["kaede", ["guitar", "arrangement"]],
        ["ruu", ["vocals"]],
        ["tomas", ["bass", "mix"]],
        ["hiro", ["drums"]],
      ],
      "kaede",
    ),
    await entry(
      e3.id,
      "Night Shift Strings",
      "Last Departure",
      VIDEOS[1],
      [
        ["mio", ["guitar"]],
        ["ayaka", ["keys", "mix"]],
      ],
      "mio",
    ),
    await entry(
      e3.id,
      "Mochi & the Overdrives",
      "Ekimae Blues",
      VIDEOS[2],
      [
        ["mochi", ["guitar", "vocals"]],
        ["leo", ["bass"]],
        ["hiro", ["drums"]],
      ],
      "mochi",
    ),
    await entry(
      e3.id,
      "Kintsugi Riff",
      "Gold in the Cracks",
      VIDEOS[3],
      [
        ["santi", ["guitar"]],
        ["yume", ["keys"]],
      ],
      "santi",
    ),
  ];
  // Every voter scores every entry they're not on.
  const voterScores: Record<string, number[][]> = {
    nagi: [
      [5, 5, 4],
      [4, 4, 5],
      [5, 4, 4],
      [4, 4, 4],
    ],
    sam: [
      [4, 5, 5],
      [4, 5, 4],
      [5, 3, 4],
      [4, 4, 3],
    ],
    yume: [
      [4, 5, 5],
      [4, 4, 5],
      [5, 4, 5],
      [0, 0, 0],
    ],
    leo: [
      [5, 5, 4],
      [4, 4, 4],
      [0, 0, 0],
      [4, 5, 4],
    ],
  };
  const e3comments: Record<string, string> = {
    nagi: "That key change at the bridge got me. The bass line is doing so much work.",
    sam: "Felt like the end credits of a movie I want to watch.",
  };
  for (const [voter, rows] of Object.entries(voterScores)) {
    const [b] = await db
      .insert(s.ballots)
      .values({ editionId: e3.id, voterUserId: u[voter].id, submittedAt: at(-161) })
      .returning();
    for (let i = 0; i < e3entries.length; i++) {
      const onTeam = (voter === "yume" && i === 3) || (voter === "leo" && i === 2);
      if (onTeam) continue;
      await db
        .insert(s.scores)
        .values(c3.map((c, k) => ({ ballotId: b.id, entryId: e3entries[i].id, criterionId: c.id, value: rows[i][k] })));
    }
    if (e3comments[voter]) {
      await db
        .insert(s.comments)
        .values({ ballotId: b.id, entryId: e3entries[0].id, body: e3comments[voter], anonymous: voter === "sam" });
    }
  }
  const allScores = await db.select().from(s.scores);
  const computed = computeResults(
    e3entries.map((x) => x.id),
    c3.map((c) => c.id),
    allScores,
  );
  await db.insert(s.results).values(
    computed.entries.map((r) => ({
      editionId: e3.id,
      entryId: r.entryId,
      placement: r.placement,
      overall: r.overall,
      criterionScores: r.criterionScores,
      source: "computed" as const,
    })),
  );
  await db.insert(s.awards).values(
    computed.awards.map((a) => ({
      editionId: e3.id,
      entryId: a.entryId,
      criterionId: a.criterionId,
      score: a.score,
      label: `Best ${c3.find((c) => c.id === a.criterionId)!.name.toLowerCase()}`,
    })),
  );
  await db
    .update(s.editions)
    .set({ resultsPublishedAt: at(-158) })
    .where(sql`id = ${e3.id}`);

  /* ---------- Beatoff #1: typed-in archive edition ---------- */
  const { e: e1 } = await edition(
    { slug: "beatoff-1", number: 1, theme: "Free theme", isArchiveImport: true, resultsPublishedAt: at(-560) },
    [],
  );
  const a1 = await entry(e1.id, "Los Capotrastes", "Nuestra primera vez", VIDEOS[4], [
    ["santi", ["guitar"]],
    ["ayaka", ["vocals"]],
  ]);
  const a2 = await entry(e1.id, "Solo Kaede", "First Light", VIDEOS[5], [["kaede", ["guitar", "production"]]]);
  await db.insert(s.results).values([
    { editionId: e1.id, entryId: a1.id, placement: 1, source: "manual" },
    { editionId: e1.id, entryId: a2.id, placement: 2, source: "manual" },
  ]);

  /* ---------- Beatoff #4: current, voting open ---------- */
  const { e: e4 } = await edition(
    {
      slug: "beatoff-4",
      number: 4,
      theme: "Midnight",
      description: "Make a track for the hours after midnight. Any genre, any lineup.",
      posterUrl: "/posters/beatoff-4.jpg",
      posterArtist: "@kienleese",
      posterArtistUrl: "https://instagram.com/kienleese",
      rules:
        "One entry per team. YouTube links only (public or unlisted).\nOne team per person, except vocals and drums.",
      announcedAt: at(-30),
      submissionsOpenAt: at(-29),
      submissionsCloseAt: at(-5),
      votingOpenAt: at(-3),
      votingCloseAt: at(7),
    },
    ["Originality", "Execution", "Use of the theme"],
  );
  await entry(
    e4.id,
    "Velvet Capo",
    "Sakura Protocol",
    VIDEOS[6],
    [
      ["kaede", ["guitar"]],
      ["ruu", ["vocals"]],
      ["hiro", ["drums"]],
    ],
    "kaede",
  );
  await entry(
    e4.id,
    "Mochi & the Overdrives",
    "Mecha Heartbeat",
    VIDEOS[7],
    [
      ["mochi", ["guitar", "vocals"]],
      ["leo", ["bass"]],
      ["kaede", ["guitar"]],
    ],
    "mochi",
  );
  await entry(e4.id, "Sora Yume", "Skyline Episode 1", VIDEOS[1], [["yume", ["keys", "production"]]], "yume");

  console.log("Seeded: Beatoff #1 (archive), #3 (results out), #4 (voting open), 12 sample users.");
  console.log("Kaede is on two #4 teams as guitar, so the conflict check has something to flag.");
}
