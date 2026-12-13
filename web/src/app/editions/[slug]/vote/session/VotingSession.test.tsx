// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { saveComment, saveScore, submitBallot } from "@/app/editions/[slug]/vote/actions";
import { VotingSession } from "./VotingSession";

vi.mock("@/app/editions/[slug]/vote/actions", () => ({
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
  { id: "c1", name: "Mix", description: "How it sounds", weight: 1 },
  { id: "c2", name: "Vibe", description: "", weight: 1 },
];

function session(props: Partial<Parameters<typeof VotingSession>[0]> = {}) {
  return render(
    <VotingSession
      slug="beatoff-7"
      editionLabel="Beatoff #7 · Rain"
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
const entry = (title: string) => screen.getByRole("article", { name: title });
const radio = (title: string, criterion: string, value: number) =>
  within(within(entry(title)).getByRole("group", { name: new RegExp(`^${criterion}`) })).getByRole("radio", {
    name: String(value),
  });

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

describe("VotingSession", () => {
  it("renders a clean full-screen stage without a redundant right rail, saves scores, and submits when complete", async () => {
    session();
    expect(document.body.style.overflow).toBe("hidden");
    expect(screen.getByRole("link", { name: "Back to ballot summary" }).getAttribute("href")).toBe(
      "/editions/beatoff-7/vote",
    );
    expect(status()).toBe("Your scores save as you go.");

    const a = entry("Song A");
    expect(within(a).getByText("About A")).toBeTruthy();
    expect(within(a).getByText("How it sounds")).toBeTruthy();
    expect(within(a).getByRole("img", { name: "Team A: Kaede" })).toBeTruthy();
    expect(within(a).getAllByRole("radio")).toHaveLength(12);
    expect(within(entry("Song B")).getByRole("link", { name: "Watch on YouTube" })).toBeTruthy();

    await pick("Song A", "Mix", 4);
    expect(saveScore).toHaveBeenCalledWith("beatoff-7", "a", "c1", 4);
    expect(status()).toBe("Saved.");

    await pick("Song A", "Vibe", 0);
    await pick("Song B", "Mix", 5);
    await pick("Song B", "Vibe", 3);

    const main = screen.getByRole("main", { name: "Full-screen voting session" });
    expect(main.hasAttribute("data-lenis-prevent")).toBe(true);
    const submitButtons = screen.getAllByRole("button", { name: "Submit ballot" }) as HTMLButtonElement[];
    expect(submitButtons.every((b) => !b.disabled)).toBe(true);
    await act(async () => {
      fireEvent.click(submitButtons[0]);
    });
    expect(submitBallot).toHaveBeenCalledWith("beatoff-7");
    expect(screen.getByText("Ballot submitted")).toBeTruthy();
    expect(status()).toBe("Your ballot is in. You can change it until voting closes.");

    await pick("Song B", "Vibe", 2);
    expect(status()).toBe("Saved. Your ballot is updated.");
  });

  it("navigates via Previous/Next and the left entry drawer (holding progress and Next unscored)", () => {
    session({ initialScores: { "a|c1": 4, "a|c2": 5 } });
    // Defaults to first unscored entry (Song B, 2 / 2).
    expect(screen.getByRole("button", { name: "All entries shortcut" }).textContent).toContain("2 / 2");

    fireEvent.click(within(entry("Song B")).getByRole("button", { name: "Previous" }));
    expect(screen.getByRole("button", { name: "All entries shortcut" }).textContent).toContain("1 / 2");
    fireEvent.click(within(entry("Song A")).getByRole("button", { name: "Next" }));
    expect(screen.getByRole("button", { name: "All entries shortcut" }).textContent).toContain("2 / 2");

    // Open left drawer: shows progress, Done vs 0/2, Next unscored, direct entry jump, backdrop/Close/Escape.
    fireEvent.click(screen.getByRole("button", { name: "All entries shortcut" }));
    const nav = screen.getByRole("navigation", { name: "Choose an entry to score" });
    expect(within(nav).getByText("2 of 4")).toBeTruthy();
    expect(within(nav).getByText("Done")).toBeTruthy();
    expect(within(nav).getByText("0/2")).toBeTruthy();

    fireEvent.click(within(nav).getByText("Song A"));
    expect(screen.queryByRole("navigation", { name: "Choose an entry to score" })).toBeNull();
    expect(screen.getByRole("button", { name: "All entries shortcut" }).textContent).toContain("1 / 2");

    fireEvent.click(screen.getByRole("button", { name: "All entries shortcut" }));
    fireEvent.click(screen.getByRole("button", { name: "Next unscored" }));
    expect(screen.getByRole("button", { name: "All entries shortcut" }).textContent).toContain("2 / 2");

    fireEvent.click(screen.getByRole("button", { name: "All entries shortcut" }));
    fireEvent.click(screen.getByRole("button", { name: "Close entry list" }));
    expect(screen.queryByRole("navigation", { name: "Choose an entry to score" })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "All entries shortcut" }));
    fireEvent.click(screen.getByRole("button", { name: "Dismiss entry list" }));
    expect(screen.queryByRole("navigation", { name: "Choose an entry to score" })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "All entries shortcut" }));
    fireEvent.keyDown(window, { key: "Enter" });
    expect(screen.getByRole("navigation", { name: "Choose an entry to score" })).toBeTruthy();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("navigation", { name: "Choose an entry to score" })).toBeNull();
  });

  it("opens directly on initialEntryId, or falls back to entry 0 when all entries are scored", () => {
    const first = session({ initialEntryId: "b" });
    expect(screen.getByRole("button", { name: "All entries shortcut" }).textContent).toContain("2 / 2");
    first.unmount();
    expect(document.body.style.overflow).toBe("");

    session({
      initiallySubmitted: true,
      initialEntryId: "missing",
      initialScores: { "a|c1": 3, "a|c2": 3, "b|c1": 4, "b|c2": 4 },
    });
    expect(screen.getByRole("button", { name: "All entries shortcut" }).textContent).toContain("1 / 2");
    expect(status()).toBe("Your ballot is in.");
    // Drawer omits Next unscored when every entry is scored.
    fireEvent.click(screen.getByRole("button", { name: "All entries shortcut" }));
    expect(screen.queryByRole("button", { name: "Next unscored" })).toBeNull();
  });

  it("surfaces score and submit errors and saves anonymous/signed comments", async () => {
    vi.useFakeTimers();
    session({ initialComments: { b: { body: "Old", anonymous: false } } });

    vi.mocked(saveScore).mockResolvedValueOnce({ ok: false, error: "Voting isn’t open." });
    await pick("Song A", "Mix", 1);
    expect(screen.getByRole("alert").textContent).toBe("Voting isn’t open.");
    expect(status()).toBe("");
    // Drawer also blanks status while an error is shown.
    fireEvent.click(screen.getByRole("button", { name: "All entries shortcut" }));
    fireEvent.click(screen.getByRole("button", { name: "Close entry list" }));

    vi.mocked(saveScore).mockResolvedValueOnce({ ok: false } as never);
    await pick("Song A", "Mix", 2);
    expect(screen.getByRole("alert").textContent).toBe("Couldn’t save. Check your connection and try again.");

    await pick("Song A", "Mix", 3);
    expect(screen.queryByRole("alert")).toBeNull();

    const box = within(entry("Song A")).getByLabelText("Comment for the team (optional)") as HTMLTextAreaElement;
    const showName = within(entry("Song A")).getByRole("checkbox", {
      name: "Show my name on this comment",
    }) as HTMLInputElement;
    fireEvent.change(box, { target: { value: "Great" } });
    await act(async () => {
      vi.advanceTimersByTime(700);
    });
    expect(saveComment).toHaveBeenCalledWith("beatoff-7", "a", "Great", true);
    expect(status()).toBe("Comment saved.");

    fireEvent.click(showName);
    await act(async () => {
      vi.advanceTimersByTime(700);
    });
    expect(saveComment).toHaveBeenLastCalledWith("beatoff-7", "a", "Great", false);

    // Existing signed comment and toggling before writing.
    const bBox = within(entry("Song B")).getByLabelText("Comment for the team (optional)") as HTMLTextAreaElement;
    fireEvent.change(bBox, { target: { value: "Older" } });
    await act(async () => {
      vi.advanceTimersByTime(700);
    });
    expect(saveComment).toHaveBeenLastCalledWith("beatoff-7", "b", "Older", false);

    vi.useRealTimers();
    cleanup();
    vi.useFakeTimers();
    session({ initialScores: { "a|c1": 3, "a|c2": 3, "b|c1": 3, "b|c2": 3 } });
    fireEvent.click(within(entry("Song B")).getByRole("checkbox", { name: "Show my name on this comment" }));
    await act(async () => {
      vi.advanceTimersByTime(700);
    });
    expect(saveComment).toHaveBeenLastCalledWith("beatoff-7", "b", "", false);

    vi.mocked(submitBallot).mockResolvedValueOnce({ ok: false, error: "Could not submit." });
    await act(async () => {
      fireEvent.click(screen.getAllByRole("button", { name: "Submit ballot" })[1]);
    });
    expect(screen.getByRole("alert").textContent).toBe("Could not submit.");
  });

  it("hides per-category weight badges during voting even when custom weights are configured", () => {
    session({
      criteria: [
        { id: "c1", name: "Mix", description: "", weight: 0.9 },
        { id: "c2", name: "Theme", description: "", weight: 1.4 },
      ],
    });
    expect(screen.queryByText("0.9×")).toBeNull();
    expect(screen.queryByText("1.4×")).toBeNull();
  });
});
