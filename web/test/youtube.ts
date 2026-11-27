/** Fakes the YouTube oEmbed lookup that fetchVideoInfo makes. */
import { vi } from "vitest";

/** Makes every fetch answer like oEmbed with this status (and, for 200, this body). */
export function stubOEmbed(status = 200, body: Record<string, string> = { title: "Song", author_name: "Band" }) {
  const fetchMock = vi.fn(async () => new Response(JSON.stringify(body), { status }));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}
