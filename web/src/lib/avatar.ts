/**
 * Discord avatar URLs. A null hash (or no linked account) uses Discord's default
 * avatar, picked from the user ID the way Discord does for new-style usernames.
 */
export function avatarUrl(discordId: string | null | undefined, hash: string | null | undefined, size = 64) {
  if (discordId && hash) {
    const ext = hash.startsWith("a_") ? "gif" : "png";
    return `https://cdn.discordapp.com/avatars/${discordId}/${hash}.${ext}?size=${size}`;
  }
  let index = 0;
  if (discordId && /^\d+$/.test(discordId)) {
    index = Number((BigInt(discordId) >> BigInt(22)) % BigInt(6));
  }
  return `https://cdn.discordapp.com/embed/avatars/${index}.png`;
}
