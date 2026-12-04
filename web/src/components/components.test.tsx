// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { EditionWithPhase } from "@/lib/data";
import { datesFor } from "@test/dates";
import { Avatar, AvatarStack } from "./Avatar";
import { CommunityBadge } from "./CommunityBadge";
import { CopyField } from "./CopyField";
import { Countdown } from "./Countdown";
import { Flash } from "./Flash";
import { RoleChecks } from "./RoleChecks";
import { Timeline } from "./Timeline";
import { Video } from "./Video";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("Avatar", () => {
  it("shows a linked member's Discord avatar, hidden from screen readers by default", () => {
    const { container } = render(<Avatar person={{ displayName: "Kaede", discordId: "123", avatar: "abc" }} />);
    const span = container.querySelector("span")!;
    expect(span.className).toBe("avatar");
    expect(span.getAttribute("aria-hidden")).toBe("true");
    expect(span.getAttribute("title")).toBe("Kaede");
    const img = container.querySelector("img")!;
    expect(img.getAttribute("src")).toBe("https://cdn.discordapp.com/avatars/123/abc.png?size=64");
    expect(img.getAttribute("width")).toBe("64");
  });

  it("labels itself when asked, and marks name-only credits", () => {
    render(<Avatar person={{ displayName: "Guest" }} size={32} label />);
    const avatar = screen.getByRole("img", { name: "Guest" });
    expect(avatar.className).toBe("avatar avatar-guest");
    expect(avatar.querySelector("img")!.getAttribute("width")).toBe("32");
  });

  it("counts a user link without a Discord ID as linked", () => {
    const { container } = render(<Avatar person={{ displayName: "U", userId: "u1" }} />);
    expect(container.querySelector("span")!.className).toBe("avatar");
  });
});

describe("AvatarStack", () => {
  it("names the whole team for screen readers", () => {
    render(<AvatarStack team="The Band" members={[{ displayName: "A" }, { displayName: "B" }]} />);
    const stack = screen.getByRole("img", { name: "The Band: A, B" });
    expect(stack.querySelectorAll("img")).toHaveLength(2);
  });

  it("renders nothing for an empty team", () => {
    const { container } = render(<AvatarStack team="Empty" members={[]} />);
    expect(container.innerHTML).toBe("");
  });
});

describe("CommunityBadge", () => {
  it("renders the community label when set and nothing when absent", () => {
    const { container, rerender } = render(<CommunityBadge community={null} />);
    expect(container.innerHTML).toBe("");

    rerender(<CommunityBadge community="Rat Cave" />);
    expect(screen.getByText("Rat Cave")).toBeTruthy();
  });
});

describe("CopyField", () => {
  it("copies the value and says so for two seconds", async () => {
    vi.useFakeTimers();
    const writeText = vi.fn(async () => {});
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    render(<CopyField value="https://beatoff.example/invite/abc" label="Invite link" />);

    const input = screen.getByLabelText("Invite link") as HTMLInputElement;
    expect(input.value).toBe("https://beatoff.example/invite/abc");
    expect(input.readOnly).toBe(true);
    fireEvent.focus(input);
    expect(input.selectionStart).toBe(0);
    expect(input.selectionEnd).toBe(input.value.length);

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Copy link" }));
    });
    expect(writeText).toHaveBeenCalledWith("https://beatoff.example/invite/abc");
    expect(screen.getByRole("button").textContent).toBe("Copied");

    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.getByRole("button").textContent).toBe("Copy link");
  });
});

describe("Countdown", () => {
  it("shows days, hours and minutes left, and ticks", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-26T00:00:00Z"));
    const { unmount } = render(<Countdown to="2026-11-28T03:04:30Z" label="Voting closes in" />);
    const timer = screen.getByRole("timer");
    expect(timer.textContent).toBe("Voting closes in2days03hours04minutes");

    act(() => {
      vi.advanceTimersByTime(24 * 3600 * 1000 + 15000);
    });
    expect(timer.textContent).toBe("Voting closes in1day03hours04minutes");
    const clear = vi.spyOn(globalThis, "clearInterval");
    unmount();
    expect(clear).toHaveBeenCalledTimes(1);
  });

  it("stops at zero once the moment has passed", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-26T00:00:00Z"));
    render(<Countdown to="2026-11-25T00:00:00Z" label="Done" />);
    expect(screen.getByRole("timer").textContent).toBe("Done0days00hours00minutes");
  });
});

describe("Flash", () => {
  it("shows an error over a success message", () => {
    render(<Flash ok="Saved." error="Try again." />);
    expect(screen.getByRole("alert").textContent).toBe("Try again.");
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("shows a success message", () => {
    render(<Flash ok="Saved." />);
    expect(screen.getByRole("status").textContent).toBe("Saved.");
  });

  it("shows nothing without a message", () => {
    const { container } = render(<Flash />);
    expect(container.innerHTML).toBe("");
  });
});

describe("RoleChecks", () => {
  it("offers every role, with the selected ones ticked", () => {
    render(<RoleChecks legend="Your roles" selected={["bass", "mix"]} />);
    expect(screen.getByRole("group", { name: "Your roles" })).toBeTruthy();
    const boxes = screen.getAllByRole("checkbox") as HTMLInputElement[];
    expect(boxes).toHaveLength(10);
    expect(boxes.filter((b) => b.checked).map((b) => b.value)).toEqual(["bass", "mix"]);
    expect(new Set(boxes.map((b) => b.name))).toEqual(new Set(["roles"]));
  });

  it("can use another field name and start empty", () => {
    render(<RoleChecks legend="Roles" name="memberRoles" />);
    const boxes = screen.getAllByRole("checkbox") as HTMLInputElement[];
    expect(boxes.every((b) => b.name === "memberRoles" && !b.checked)).toBe(true);
  });
});

describe("Timeline", () => {
  const edition = (phase: EditionWithPhase["phase"], over: Partial<EditionWithPhase> = {}) =>
    ({ ...datesFor(phase), phase, ...over }) as EditionWithPhase;
  const states = () => screen.getAllByRole("listitem").map((li) => li.className);

  it("lights the current step", () => {
    render(<Timeline edition={edition("voting")} />);
    expect(states()).toEqual(["done", "done", "done", "now", "later"]);
    expect(screen.getAllByRole("listitem")[3].getAttribute("aria-current")).toBe("step");
  });

  it("treats closed voting as the run-up to results", () => {
    render(<Timeline edition={edition("tallying")} />);
    expect(states()).toEqual(["done", "done", "done", "done", "now"]);
    expect(screen.getAllByRole("listitem")[4].textContent).toBe("ResultsRevealed after voting");
  });

  it("shows the dates, or what's still unscheduled", () => {
    const d = (s: string) => new Date(s);
    render(
      <Timeline
        edition={edition("results", {
          announcedAt: d("2026-11-01T00:00:00Z"),
          submissionsOpenAt: d("2026-11-02T00:00:00Z"),
          submissionsCloseAt: d("2026-12-14T00:00:00Z"),
          votingOpenAt: d("2026-12-18T00:00:00Z"),
          votingCloseAt: d("2026-12-28T00:00:00Z"),
          resultsPublishedAt: d("2026-12-30T00:00:00Z"),
        })}
      />,
    );
    expect(screen.getAllByRole("listitem").map((li) => li.querySelector("p")!.textContent)).toEqual([
      "1 November",
      "Until 14 December",
      "14 December – 18 December",
      "18 December – 28 December",
      "30 December",
    ]);
    cleanup();

    render(<Timeline edition={edition("draft")} />);
    expect(states()).toEqual(["later", "later", "later", "later", "later"]);
    expect(screen.getAllByRole("listitem").map((li) => li.querySelector("p")!.textContent)).toEqual([
      "Not set",
      "Not scheduled",
      "Not scheduled",
      "Not scheduled",
      "Revealed after voting",
    ]);
  });
});

describe("Video", () => {
  it("shows the thumbnail and loads the player on click", () => {
    const { container } = render(<Video id="dQw4w9WgXcQ" title="Our Song" />);
    expect(container.querySelector("img")!.getAttribute("src")).toBe(
      "https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg",
    );
    expect(container.querySelector("iframe")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Play Our Song" }));
    const frame = screen.getByTitle("Our Song");
    expect(frame.getAttribute("src")).toBe("https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1");
    expect(container.querySelector("img")).toBeNull();
  });

  it("links to YouTube when embedding is off", () => {
    render(<Video id="dQw4w9WgXcQ" title="Our Song" embeddable={false} />);
    expect(screen.queryByRole("button")).toBeNull();
    const link = screen.getByRole("link", { name: "Watch on YouTube" });
    expect(link.getAttribute("href")).toBe("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
    expect(link.getAttribute("target")).toBe("_blank");
  });
});
