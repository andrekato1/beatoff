const ID = /^[A-Za-z0-9_-]{11}$/;

/** Extracts the 11-character video ID from any common YouTube link, or returns null. */
export function parseYouTubeId(input: string): string | null {
  const raw = input.trim();
  if (ID.test(raw)) return raw;
  let url: URL;
  try {
    url = new URL(raw.startsWith("http") ? raw : `https://${raw}`);
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^www\.|^m\.|^music\./, "");
  let id: string | null = null;
  if (host === "youtu.be") {
    id = url.pathname.slice(1).split("/")[0];
  } else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (url.pathname === "/watch") id = url.searchParams.get("v");
    else {
      const m = url.pathname.match(/^\/(?:embed|shorts|live|v)\/([^/?#]+)/);
      if (m) id = m[1];
    }
  }
  return id && ID.test(id) ? id : null;
}

export type VideoInfo = {
  title: string | null;
  channel: string | null;
  thumbnail: string | null;
  embeddable: boolean;
  found: boolean;
};

/**
 * Looks the video up through YouTube oEmbed (free, no API key).
 * 401/403 means embedding is disabled; 404 means private or deleted.
 */
export async function fetchVideoInfo(id: string): Promise<VideoInfo> {
  const watch = `https://www.youtube.com/watch?v=${id}`;
  try {
    const res = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(watch)}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
    });
    if (res.ok) {
      const j = (await res.json()) as { title?: string; author_name?: string; thumbnail_url?: string };
      return {
        title: j.title ?? null,
        channel: j.author_name ?? null,
        thumbnail: j.thumbnail_url ?? thumbnailUrl(id),
        embeddable: true,
        found: true,
      };
    }
    if (res.status === 401 || res.status === 403) {
      return { title: null, channel: null, thumbnail: thumbnailUrl(id), embeddable: false, found: true };
    }
    return { title: null, channel: null, thumbnail: null, embeddable: false, found: false };
  } catch {
    // Network trouble shouldn't block a submission; assume it embeds and let organizers check.
    return { title: null, channel: null, thumbnail: thumbnailUrl(id), embeddable: true, found: true };
  }
}

/** The video's large thumbnail image URL. */
export const thumbnailUrl = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
/** The video's page on YouTube. */
export const watchUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;
/** The video's privacy-enhanced embed URL. */
export const embedUrl = (id: string) => `https://www.youtube-nocookie.com/embed/${id}`;
