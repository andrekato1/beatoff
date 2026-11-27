/**
 * One team per person, with exceptions (openspec/specs/submissions): a person may join extra
 * teams only in an edition's exempt roles (default: vocals, drums). So a person is
 * flagged when they hold a non-exempt role on more than one active entry.
 * Organizers can approve a flagged membership; approved ones stop counting.
 */

export type MembershipForConflict = {
  membershipId: string;
  entryId: string;
  personId: string;
  roles: string[];
  approved: boolean;
};

export type Conflict = {
  personId: string;
  /** All of this person's memberships in the edition, for the organizer to review. */
  memberships: MembershipForConflict[];
};

/** The people who break the one-team rule, with all their memberships in the edition. */
export function findConflicts(memberships: MembershipForConflict[], exemptRoles: string[]): Conflict[] {
  const exempt = new Set(exemptRoles.map((r) => r.toLowerCase()));
  const byPerson = new Map<string, MembershipForConflict[]>();
  for (const m of memberships) {
    const list = byPerson.get(m.personId) ?? [];
    list.push(m);
    byPerson.set(m.personId, list);
  }

  const conflicts: Conflict[] = [];
  for (const [personId, list] of byPerson) {
    if (new Set(list.map((m) => m.entryId)).size < 2) continue;
    const counting = list.filter(
      (m) => !m.approved && (m.roles.length === 0 || m.roles.some((r) => !exempt.has(r.toLowerCase()))),
    );
    if (counting.length > 1) conflicts.push({ personId, memberships: list });
  }
  return conflicts;
}
