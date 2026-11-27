export const MEMBER_ROLES = [
  "guitar",
  "bass",
  "drums",
  "vocals",
  "keys",
  "production",
  "mix",
  "arrangement",
  "video",
  "other",
] as const;

export type MemberRole = (typeof MEMBER_ROLES)[number];

/** Roles as a comma-separated list with the first letter capitalised. */
export function formatRoles(roles: string[]): string {
  if (roles.length === 0) return "";
  const text = roles.join(", ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}
