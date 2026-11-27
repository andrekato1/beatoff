import { describe, expect, it } from "vitest";
import { avatarUrl } from "./avatar";

describe("avatarUrl", () => {
  it("uses the uploaded avatar, animated or not", () => {
    expect(avatarUrl("123", "abc")).toBe("https://cdn.discordapp.com/avatars/123/abc.png?size=64");
    expect(avatarUrl("123", "a_abc", 128)).toBe("https://cdn.discordapp.com/avatars/123/a_abc.gif?size=128");
  });
  it("picks a default avatar from the user ID when there's no hash", () => {
    expect(avatarUrl("175928847299117063", null)).toBe("https://cdn.discordapp.com/embed/avatars/2.png");
    expect(avatarUrl("100000000000000000", undefined)).toBe("https://cdn.discordapp.com/embed/avatars/0.png");
  });
  it("falls back to the first default avatar without a usable ID", () => {
    expect(avatarUrl(null, "abc")).toBe("https://cdn.discordapp.com/embed/avatars/0.png");
    expect(avatarUrl(undefined, null)).toBe("https://cdn.discordapp.com/embed/avatars/0.png");
    expect(avatarUrl("not-a-number", null)).toBe("https://cdn.discordapp.com/embed/avatars/0.png");
  });
});
