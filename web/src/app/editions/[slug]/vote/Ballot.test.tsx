// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { saveComment, saveScore, submitBallot } from "./actions";
import { Ballot } from "./Ballot";

// The server actions have their own tests; here they're stand-ins the ballot calls.
vi.mock("./actions", () => ({
  saveScore: vi.fn(async () => ({ ok: true })),
  saveComment: vi.fn(async () => ({ ok: true })),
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
  { id: "c1", name: "Mix", description: "How it sounds" },
  { id: "c2", name: "Vibe", description: "" },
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
const entry = (title: string) => screen.getByRole("article", { name: title });
const radio = (title: string, criterion: string, value: number) =>
  within(within(entry(title)).getByRole("group", { name: new RegExp(`^${criterion}`) })).getByRole("radio", {
    name: String(value),
  });

/** Picks a score and lets the save finish. */
async function pick(title: string, criterion: string, value: number) {
  await act(async () => {
    fireEvent.click(radio(title, criterion, value));
  });
}

beforeEach(() => {
  vi.mocked(saveScore).mockResolvedValue({ ok: true });
  vi.mocked(saveComment).mockResolvedValue({ ok: true });
  vi.mocked(submitBallot).mockResolvedValue({ ok: true });
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("Ballot", () => {
  it("shows every entry with its scale and progress", () => {
    ballot();
    expect(progress()).toBe("0 of 4");
    expect(status()).toBe("Your scores save as you go.");
    expect(
      screen
        .getAllByRole("button", { name: /Score everything to submit|Submit ballot/ })
        .every((b) => (b as HTMLButtonElement).disabled),
    ).toBe(true);
    expect(screen.getByText("4 scores to go.")).toBeTruthy();

    const a = entry("Song A");
    expect(within(a).getByText("About A")).toBeTruthy();
    expect(within(a).getByText("How it sounds")).toBeTruthy();
    expect(within(a).getByRole("img", { name: "Team A: Kaede" })).toBeTruthy();
    expect(within(a).getAllByRole("radio")).toHaveLength(12);
    // No description, no members, no embed.
    const b = entry("Song B");
    expect(b.querySelector(".prose")).toBeNull();
    expect(within(b).getByRole("link", { name: "Watch on YouTube" })).toBeTruthy();
  });

  it("saves each score and submits once everything is scored", async () => {
    ballot();
    await pick("Song A", "Mix", 4);
    expect(saveScore).toHaveBeenCalledWith("beatoff-7", "a", "c1", 4);
    expect((radio("Song A", "Mix", 4) as HTMLInputElement).checked).toBe(true);
    expect(progress()).toBe("1 of 4");
    expect(status()).toBe("Saved.");

    await pick("Song A", "Vibe", 0);
    await pick("Song B", "Mix", 5);
    await pick("Song B", "Vibe", 3);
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
    expect(screen.queryByRole("button", { name: "Submit ballot" })).toBeNull();

    await pick("Song B", "Vibe", 2);
    expect(status()).toBe("Saved. Your ballot is updated.");
  });

  it("starts from a submitted ballot", () => {
    ballot({ initiallySubmitted: true, initialScores: { "a|c1": 3, "a|c2": 3, "b|c1": 3, "b|c2": 3 } });
    expect(status()).toBe("Your ballot is in.");
    expect(progress()).toBe("4 of 4");
    expect(screen.getByText("Ballot submitted")).toBeTruthy();
    expect((radio("Song B", "Vibe", 3) as HTMLInputElement).checked).toBe(true);
  });

  it("shows save errors, with a fallback message, and clears them on success", async () => {
    ballot();
    vi.mocked(saveScore).mockResolvedValueOnce({ ok: false, error: "Voting isn’t open for this edition." });
    await pick("Song A", "Mix", 1);
    expect(screen.getByRole("alert").textContent).toBe("Voting isn’t open for this edition.");
    expect(status()).toBe("");

    vi.mocked(saveScore).mockResolvedValueOnce({ ok: false } as never);
    await pick("Song A", "Mix", 2);
    expect(screen.getByRole("alert").textContent).toBe("Couldn’t save. Check your connection and try again.");

    await pick("Song A", "Mix", 3);
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("shows why a submit failed", async () => {
    ballot({ initialScores: { "a|c1": 3, "a|c2": 3, "b|c1": 3, "b|c2": 3 } });
    vi.mocked(submitBallot).mockResolvedValueOnce({ ok: false, error: "Score every entry on every criterion first." });
    const buttons = screen.getAllByRole("button", { name: "Submit ballot" });
    await act(async () => {
      fireEvent.click(buttons[1]);
    });
    expect(screen.getByRole("alert").textContent).toBe("Score every entry on every criterion first.");
    expect(screen.queryByText("Ballot submitted")).toBeNull();
  });

  it("saves comments as anonymous by default, with an opt-in to show the voter's name", async () => {
    vi.useFakeTimers();
    ballot({ initialComments: { b: { body: "Old", anonymous: false } } });
    const box = within(entry("Song A")).getByLabelText("Comment for the team (optional)") as HTMLTextAreaElement;
    expect(box.value).toBe("");
    const showName = within(entry("Song A")).getByRole("checkbox", {
      name: "Show my name on this comment",
    }) as HTMLInputElement;
    expect(showName.checked).toBe(false);

    fireEvent.change(box, { target: { value: "Gr" } });
    fireEvent.change(box, { target: { value: "Great" } });
    expect(status()).toBe("Saving…");
    await act(async () => {
      vi.advanceTimersByTime(700);
    });
    expect(saveComment).toHaveBeenCalledTimes(1);
    expect(saveComment).toHaveBeenCalledWith("beatoff-7", "a", "Great", true);
    expect(status()).toBe("Comment saved.");

    fireEvent.click(showName);
    await act(async () => {
      vi.advanceTimersByTime(700);
    });
    expect(saveComment).toHaveBeenLastCalledWith("beatoff-7", "a", "Great", false);

    // Starting from a saved signed comment.
    const bBox = within(entry("Song B")).getByLabelText("Comment for the team (optional)") as HTMLTextAreaElement;
    expect(bBox.value).toBe("Old");
    const bShowName = within(entry("Song B")).getByRole("checkbox", {
      name: "Show my name on this comment",
    }) as HTMLInputElement;
    expect(bShowName.checked).toBe(true);
    fireEvent.change(bBox, { target: { value: "Older" } });
    await act(async () => {
      vi.advanceTimersByTime(700);
    });
    expect(saveComment).toHaveBeenLastCalledWith("beatoff-7", "b", "Older", false);
  });

  it("toggles showing name before any comment is written", async () => {
    vi.useFakeTimers();
    ballot();
    fireEvent.click(within(entry("Song B")).getByRole("checkbox", { name: "Show my name on this comment" }));
    await act(async () => {
      vi.advanceTimersByTime(700);
    });
    expect(saveComment).toHaveBeenCalledWith("beatoff-7", "b", "", false);
  });
});
