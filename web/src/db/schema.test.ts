import { PgTable, getTableConfig } from "drizzle-orm/pg-core";
import { getTableName, is } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import * as schema from "./schema";

const tables: PgTable[] = Object.values(schema as Record<string, unknown>).filter((v): v is PgTable => is(v, PgTable));

/** Every foreign key as "table.column -> target.column (on delete)". */
function foreignKeys() {
  return tables.flatMap((t) => {
    const { name, foreignKeys } = getTableConfig(t);
    return foreignKeys.map((fk) => {
      const ref = fk.reference();
      const target = getTableName(ref.foreignTable);
      return `${name}.${ref.columns[0].name} -> ${target}.${ref.foreignColumns[0].name} (${fk.onDelete})`;
    });
  });
}

describe("schema", () => {
  it("has every table the migrations create", () => {
    expect(tables.map((t) => getTableName(t)).sort()).toEqual(
      [
        "archive_comments",
        "audit_log",
        "awards",
        "ballots",
        "comments",
        "criteria",
        "editions",
        "entries",
        "entry_members",
        "invites",
        "people",
        "results",
        "scores",
        "sessions",
        "users",
      ].sort(),
    );
  });

  it("deletes an edition's data with it, and keeps credits when accounts go", () => {
    expect(foreignKeys().sort()).toEqual(
      [
        "archive_comments.entry_id -> entries.id (cascade)",
        "archive_comments.hidden_by -> users.id (set null)",
        "audit_log.actor_user_id -> users.id (set null)",
        "awards.criterion_id -> criteria.id (set null)",
        "awards.edition_id -> editions.id (cascade)",
        "awards.entry_id -> entries.id (cascade)",
        "ballots.edition_id -> editions.id (cascade)",
        "ballots.voter_user_id -> users.id (cascade)",
        "comments.ballot_id -> ballots.id (cascade)",
        "comments.entry_id -> entries.id (cascade)",
        "comments.hidden_by -> users.id (set null)",
        "criteria.edition_id -> editions.id (cascade)",
        "entries.captain_user_id -> users.id (set null)",
        "entries.edition_id -> editions.id (cascade)",
        "entry_members.conflict_approved_by -> users.id (set null)",
        "entry_members.entry_id -> entries.id (cascade)",
        "entry_members.person_id -> people.id (cascade)",
        "invites.created_by -> users.id (set null)",
        "invites.entry_id -> entries.id (cascade)",
        "people.user_id -> users.id (set null)",
        "results.edition_id -> editions.id (cascade)",
        "results.entry_id -> entries.id (cascade)",
        "scores.ballot_id -> ballots.id (cascade)",
        "scores.criterion_id -> criteria.id (cascade)",
        "scores.entry_id -> entries.id (cascade)",
        "sessions.user_id -> users.id (cascade)",
      ].sort(),
    );
  });

  it("allows one ballot per voter and one credit per person on a team", () => {
    const unique = tables.flatMap((t) => {
      const { name, indexes } = getTableConfig(t);
      return indexes.filter((i) => i.config.unique).map((i) => `${name}:${i.config.name}`);
    });
    expect(unique.sort()).toEqual([
      "ballots:ballots_edition_voter_idx",
      "entry_members:entry_members_entry_person_idx",
    ]);
  });

  it("keys scores, comments and results on their natural pairs", () => {
    const pk = (t: PgTable) => getTableConfig(t).primaryKeys[0]?.columns.map((c) => c.name);
    expect(pk(schema.scores)).toEqual(["ballot_id", "entry_id", "criterion_id"]);
    expect(pk(schema.comments)).toEqual(["ballot_id", "entry_id"]);
    expect(pk(schema.results)).toEqual(["edition_id", "entry_id"]);
  });
});
