/* eslint-disable @next/next/no-img-element -- small CDN avatars; next/image adds nothing here */
import { avatarUrl } from "@/lib/avatar";

type AvatarPerson = {
  displayName: string;
  discordId?: string | null;
  avatar?: string | null;
  userId?: string | null;
};

/** One member's Discord avatar. Name-only credits use Discord's default avatar with a dashed ring. */
export function Avatar({ person, size = 64, label = false }: { person: AvatarPerson; size?: number; label?: boolean }) {
  const linked = !!person.userId || !!person.discordId;
  return (
    <span
      className={linked ? "avatar" : "avatar avatar-guest"}
      role={label ? "img" : undefined}
      aria-label={label ? person.displayName : undefined}
      aria-hidden={label ? undefined : true}
      title={person.displayName}
    >
      <img src={avatarUrl(person.discordId, person.avatar, size)} alt="" loading="lazy" width={size} height={size} />
    </span>
  );
}

/** A team's avatars in a row, labelled with the team and member names. */
export function AvatarStack({ team, members }: { team: string; members: AvatarPerson[] }) {
  if (members.length === 0) return null;
  return (
    <span className="avatars" role="img" aria-label={`${team}: ${members.map((m) => m.displayName).join(", ")}`}>
      {members.map((m, i) => (
        <Avatar key={i} person={m} />
      ))}
    </span>
  );
}
