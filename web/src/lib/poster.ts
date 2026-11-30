import type { Metadata } from "next";

export type PosterUrlResult = { ok: true; value: string | null } | { ok: false; error: string };

/** Validates an optional edition poster URL (either a site path starting with `/` or an `https://` URL). */
export function parsePosterUrl(raw: string): PosterUrlResult {
  const trimmed = raw.trim();
  if (!trimmed) return { ok: true, value: null };
  if (trimmed.startsWith("/")) {
    if (trimmed.startsWith("//") || /\s/.test(trimmed)) {
      return { ok: false, error: "Use an https:// image URL or a site path starting with /." };
    }
    return { ok: true, value: trimmed };
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:") return { ok: true, value: trimmed };
  } catch {
    // Fall through to the uniform error message.
  }
  return { ok: false, error: "Use an https:// image URL or a site path starting with /." };
}

/** Validates an optional `https://` artist profile URL. */
export function parseHttpsUrl(raw: string): PosterUrlResult {
  const trimmed = raw.trim();
  if (!trimmed) return { ok: true, value: null };
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:") return { ok: true, value: trimmed };
  } catch {
    // Fall through to the uniform error message.
  }
  return { ok: false, error: "Use an https:// URL for the artist link." };
}

/** Builds a clean filename for downloading an edition poster. */
export function posterDownloadName(editionNumber: number, posterUrl: string): string {
  const pathOnly = posterUrl.split(/[?#]/)[0];
  const match = /\.([a-zA-Z0-9]{2,5})$/.exec(pathOnly);
  const ext = match ? match[1].toLowerCase() : "jpg";
  return `beatoff-${editionNumber}-poster.${ext}`;
}

/** Resolves the site's base URL for Next.js `metadataBase` so relative OG image paths become absolute URLs. */
export function siteMetadataBase(env: Record<string, string | undefined> = process.env): URL {
  const raw = env.APP_URL?.trim();
  if (raw) {
    try {
      return new URL(raw);
    } catch {
      // Fall through to Vercel / localhost fallback.
    }
  }
  const vercel = env.VERCEL_URL?.trim();
  if (vercel) return new URL(`https://${vercel}`);
  return new URL("http://localhost:3000");
}

/** Builds Next.js page metadata, adding Open Graph and large Twitter card artwork when the edition has a poster. */
export function editionSocialMetadata({
  title,
  description,
  posterUrl,
  posterAlt,
}: {
  title: string;
  description: string;
  posterUrl: string | null;
  posterAlt: string;
}): Metadata {
  if (!posterUrl) return { title };
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [{ url: posterUrl, alt: posterAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [posterUrl],
    },
  };
}
