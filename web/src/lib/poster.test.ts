import { describe, expect, it } from "vitest";
import { editionSocialMetadata, parseHttpsUrl, parsePosterUrl, posterDownloadName, siteMetadataBase } from "./poster";

describe("parsePosterUrl", () => {
  it("accepts blank, site-relative paths, and https URLs", () => {
    expect(parsePosterUrl("")).toEqual({ ok: true, value: null });
    expect(parsePosterUrl("   ")).toEqual({ ok: true, value: null });
    expect(parsePosterUrl(" /posters/beatoff-4.jpg ")).toEqual({ ok: true, value: "/posters/beatoff-4.jpg" });
    expect(parsePosterUrl("https://cdn.example.com/art.png")).toEqual({
      ok: true,
      value: "https://cdn.example.com/art.png",
    });
  });

  it("rejects protocol-relative paths, whitespace paths, non-https schemes, and garbage", () => {
    const err = { ok: false, error: "Use an https:// image URL or a site path starting with /." };
    expect(parsePosterUrl("//evil.example/a.png")).toEqual(err);
    expect(parsePosterUrl("/posters/my file.png")).toEqual(err);
    expect(parsePosterUrl("http://example.com/a.png")).toEqual(err);
    expect(parsePosterUrl("javascript:alert(1)")).toEqual(err);
    expect(parsePosterUrl("not a url")).toEqual(err);
  });
});

describe("parseHttpsUrl", () => {
  it("accepts blank or https URLs and rejects anything else", () => {
    expect(parseHttpsUrl("")).toEqual({ ok: true, value: null });
    expect(parseHttpsUrl(" https://instagram.com/kienleese ")).toEqual({
      ok: true,
      value: "https://instagram.com/kienleese",
    });
    const err = { ok: false, error: "Use an https:// URL for the artist link." };
    expect(parseHttpsUrl("http://instagram.com/kienleese")).toEqual(err);
    expect(parseHttpsUrl("/relative")).toEqual(err);
    expect(parseHttpsUrl("not a url")).toEqual(err);
  });
});

describe("posterDownloadName", () => {
  it("preserves the file extension or falls back to jpg", () => {
    expect(posterDownloadName(4, "/posters/beatoff-4.PNG?v=2")).toBe("beatoff-4-poster.png");
    expect(posterDownloadName(3, "https://cdn.example.com/poster")).toBe("beatoff-3-poster.jpg");
  });
});

describe("siteMetadataBase", () => {
  it("uses APP_URL, then VERCEL_URL, then localhost", () => {
    expect(siteMetadataBase({ APP_URL: "https://beatoff.example" }).href).toBe("https://beatoff.example/");
    expect(siteMetadataBase({ APP_URL: "not-a-url", VERCEL_URL: "beatoff-ten.vercel.app" }).href).toBe(
      "https://beatoff-ten.vercel.app/",
    );
    expect(siteMetadataBase({}).href).toBe("http://localhost:3000/");
  });
});

describe("editionSocialMetadata", () => {
  it("returns only the title when there is no poster, and full Open Graph / Twitter cards when there is", () => {
    expect(
      editionSocialMetadata({
        title: "Beatoff #4: Midnight",
        description: "Make a track.",
        posterUrl: null,
        posterAlt: "Beatoff #4 poster",
      }),
    ).toEqual({ title: "Beatoff #4: Midnight" });

    expect(
      editionSocialMetadata({
        title: "Beatoff #4: Midnight",
        description: "Make a track.",
        posterUrl: "/posters/beatoff-4.jpg",
        posterAlt: "Beatoff #4 poster",
      }),
    ).toEqual({
      title: "Beatoff #4: Midnight",
      description: "Make a track.",
      openGraph: {
        title: "Beatoff #4: Midnight",
        description: "Make a track.",
        images: [{ url: "/posters/beatoff-4.jpg", alt: "Beatoff #4 poster" }],
      },
      twitter: {
        card: "summary_large_image",
        title: "Beatoff #4: Midnight",
        description: "Make a track.",
        images: ["/posters/beatoff-4.jpg"],
      },
    });
  });
});
