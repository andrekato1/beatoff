import { afterEach, describe, expect, it, vi } from "vitest";
import { embedUrl, fetchVideoInfo, thumbnailUrl, watchUrl } from "./youtube";

const ID = "dQw4w9WgXcQ";
const thumb = `https://i.ytimg.com/vi/${ID}/hqdefault.jpg`;

function respond(status: number, body: unknown = {}) {
  const fetchMock = vi
    .fn()
    .mockResolvedValue(new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } }));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("fetchVideoInfo", () => {
  it("asks oEmbed about the watch URL", async () => {
    const fetchMock = respond(200, {});
    await fetchVideoInfo(ID);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(
      `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${ID}`)}`,
    );
    expect(init).toMatchObject({ cache: "no-store" });
    expect(init.signal).toBeInstanceOf(AbortSignal);
  });

  it("reads the title, channel and thumbnail of an embeddable video", async () => {
    respond(200, { title: "Song", author_name: "Band", thumbnail_url: "https://img/x.jpg" });
    expect(await fetchVideoInfo(ID)).toEqual({
      title: "Song",
      channel: "Band",
      thumbnail: "https://img/x.jpg",
      embeddable: true,
      found: true,
    });
  });

  it("falls back when oEmbed leaves fields out", async () => {
    respond(200, {});
    expect(await fetchVideoInfo(ID)).toEqual({
      title: null,
      channel: null,
      thumbnail: thumb,
      embeddable: true,
      found: true,
    });
  });

  it.each([401, 403])("treats %i as found but not embeddable", async (status) => {
    respond(status);
    expect(await fetchVideoInfo(ID)).toEqual({
      title: null,
      channel: null,
      thumbnail: thumb,
      embeddable: false,
      found: true,
    });
  });

  it("treats 404 as private or deleted", async () => {
    respond(404);
    expect(await fetchVideoInfo(ID)).toEqual({
      title: null,
      channel: null,
      thumbnail: null,
      embeddable: false,
      found: false,
    });
  });

  it("assumes the video is fine when the network fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    expect(await fetchVideoInfo(ID)).toEqual({
      title: null,
      channel: null,
      thumbnail: thumb,
      embeddable: true,
      found: true,
    });
  });
});

describe("YouTube URLs", () => {
  it("builds thumbnail, watch and embed links", () => {
    expect(thumbnailUrl(ID)).toBe(thumb);
    expect(watchUrl(ID)).toBe(`https://www.youtube.com/watch?v=${ID}`);
    expect(embedUrl(ID)).toBe(`https://www.youtube-nocookie.com/embed/${ID}`);
  });
});
