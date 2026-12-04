// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { submitBallot } from "./actions";
import { Ballot } from "./Ballot";

vi.mock("./actions", () => ({
  submitBallot: vi.fn(async () => ({ ok: true })),
}));

const entries = [
  {
    id: "a",
    title: "Song A",
    teamName: "Team A",
    description: "About A",
    youtubeId: "dQw4w9WgXcQ",
    embeddable: true,
    members: [{ displayName: "Kaede", discordId: null, avatar: null, userId: null }],
  },
  {
    id: "b",
    title: "Song B",
    teamName: "Team B",
    description: "",
    youtubeId: "aqz-KE-bpKQ",
    embeddable: false,
    members: [],
  },
];
const criteria = [
  { id: "c1", name: "Mix", description: "How it sounds", weight: 1 },
  { id: "c2", name: "Vibe", description: "", weight: 1 },
];

function ballot(props: Partial<Parameters<typeof Ballot>[0]> = {}) {
  return render(
    <Ballot
      slug="beatoff-7"
      entries={entries}
      criteria={criteria}
      initialScores={{}}
      initialComments={{}}
      initiallySubmitted={false}
      {...props}
    />,
  );
}

const status = () => document.querySelector(".save-state")!.textContent;
const progress = () => document.querySelector(".ballot-progress b")!.textContent;

beforeEach(() => {
  vi.mocked(submitBallot).mockResolvedValue({ ok: true });
});

afterEach(cleanup);

describe("Ballot", () => {
  it("shows the voting summary with per-entry scores, comment previews, and links to the voting session", () => {
    ballot({
      initialScores: { "a|c1": 4, "a|c2": 5 },
      initialComments: { a: { body: "Loved the bridge", anonymous: true } },
    });
    expect(progress()).toBe("2 of 4");
    expect(status()).toBe("Your scores save as you go.");
    expect(screen.getByRole("link", { name: "Continue voting →" }).getAttribute("href")).toBe(
      "/editions/beatoff-7/vote/session",
    );
    expect(screen.getByRole("link", { name: "Jump to Song A" }).getAttribute("href")).toBe(
      "/editions/beatoff-7/vote/session?entry=a",
    );
    expect(screen.getByRole("link", { name: "Jump to Song B" }).getAttribute("href")).toBe(
      "/editions/beatoff-7/vote/session?entry=b",
    );
    expect(screen.getByText("“Loved the bridge”")).toBeTruthy();
    expect(screen.getByText("Scored")).toBeTruthy();
    expect(screen.getByText("0/2")).toBeTruthy();
    expect(screen.getByText("2 scores to go.")).toBeTruthy();
    expect(
      screen
        .getAllByRole("button", { name: /Score everything to submit|Submit ballot/ })
        .every((b) => (b as HTMLButtonElement).disabled),
    ).toBe(true);
  });

  it("labels the launch CTA for empty vs submitted ballots and submits cleanly once complete", async () => {
    const first = ballot();
    expect(screen.getByRole("link", { name: "Start voting →" })).toBeTruthy();
    first.unmount();

    ballot({ initialScores: { "a|c1": 3, "a|c2": 4, "b|c1": 5, "b|c2": 2 } });
    expect(progress()).toBe("4 of 4");
    expect(screen.getByText("Everything’s scored.")).toBeTruthy();
    const [top, bottom] = screen.getAllByRole("button", { name: "Submit ballot" }) as HTMLButtonElement[];
    expect(top.disabled).toBe(false);
    expect(bottom.disabled).toBe(false);

    await act(async () => {
      fireEvent.click(top);
    });
    expect(submitBallot).toHaveBeenCalledWith("beatoff-7");
    expect(status()).toBe("Your ballot is in. You can change it until voting closes.");
    expect(screen.getByText("Ballot submitted")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Review ballot →" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Submit ballot" })).toBeNull();
  });

  it("shows why a submit failed and starts cleanly from an already-submitted ballot", async () => {
    ballot({ initialScores: { "a|c1": 3, "a|c2": 3, "b|c1": 3, "b|c2": 3 } });
    vi.mocked(submitBallot).mockResolvedValueOnce({ ok: false, error: "Score every entry on every criterion first." });
    const buttons = screen.getAllByRole("button", { name: "Submit ballot" });
    await act(async () => {
      fireEvent.click(buttons[1]);
    });
    expect(screen.getByRole("alert").textContent).toBe("Score every entry on every criterion first.");
    expect(status()).toBe("");
    expect(screen.queryByText("Ballot submitted")).toBeNull();

    cleanup();
    ballot({ initiallySubmitted: true, initialScores: { "a|c1": 3, "a|c2": 3, "b|c1": 3, "b|c2": 3 } });
    expect(status()).toBe("Your ballot is in.");
    expect(screen.getByText("Ballot submitted")).toBeTruthy();
  });
});
