import { renderPage } from "@test/render";
import { describe, expect, it } from "vitest";
import { JOSELURU_DISCORD_URL } from "@/lib/community";
import CreditsPage, { metadata } from "./page";

describe("CreditsPage", () => {
  it("lists the JoseLuRu Discord invite and all site contributors", async () => {
    expect(metadata.title).toBe("Credits");
    const { getByRole, text } = await renderPage(CreditsPage());

    expect(getByRole("link", { name: "Join JoseLuRu Discord ↗" }).getAttribute("href")).toBe(JOSELURU_DISCORD_URL);
    expect(getByRole("link", { name: "GitHub @andrekato1 ↗" }).getAttribute("href")).toBe(
      "https://github.com/andrekato1",
    );
    expect(getByRole("link", { name: "GitHub @jj0han ↗" }).getAttribute("href")).toBe("https://github.com/jj0han");
    expect(getByRole("link", { name: "X @kienleese ↗" }).getAttribute("href")).toBe("https://x.com/kienleese");

    for (const expected of [
      "JoseLuRu",
      "@joseluru",
      "LGN",
      "@.lgn",
      "JoJaoJoao",
      "@jojaojoao",
      "Kiên Lê",
      "@kienle09",
      "Skuff",
      "@_skuff",
      "Xavier",
      "@therealbuilding",
      "RedAsh",
      "@redash_",
      "DomAdla",
      "@domadla",
    ]) {
      expect(text).toContain(expected);
    }
  });
});
