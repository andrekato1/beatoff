// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import type { Criterion } from "@/db/schema";
import type { Member, ResultRow } from "@/lib/data";
import { ResultsView } from "./ResultsView";

afterEach(cleanup);

const criterion = (id: string, name: string, weight = 1): Criterion => ({
  id,
  editionId: "ed",
  name,
  description: "",
  position: 0,
  weight,
});
const criteria = [criterion("c1", "Mix"), criterion("c2", "Vibe")];

const member = (over: Partial<Member> = {}): Member => ({
  membershipId: `m-${Math.random()}`,
  personId: "p1",
  displayName: "Kaede",
  roles: [],
  userId: null,
  discordId: null,
  avatar: null,
  conflictApprovedBy: null,
  ...over,
});

const row = (id: string, placement: number, over: Partial<ResultRow> = {}): ResultRow =>
  ({
    id,
    editionId: "ed",
    teamName: `Team ${id}`,
    title: `Song ${id}`,
    description: "",
    notes: "",
    youtubeId: "dQw4w9WgXcQ",
    ytTitle: null,
    ytChannel: null,
    ytThumbnail: null,
    embeddable: true,
    status: "active",
    captainUserId: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    members: [],
    placement,
    overall: 5 - placement / 10,
    criterionScores: { c1: 4, c2: 3.5 },
    ...over,
  }) as ResultRow;

const edition = { number: 7, theme: "Ending credits", resultsPublishedAt: new Date("2026-12-30T12:00:00Z") };

function view(props: Partial<Parameters<typeof ResultsView>[0]> = {}) {
  return render(
    <ResultsView
      edition={edition}
      criteria={criteria}
      ranked={[]}
      awards={[]}
      comments={[]}
      voterCount={null}
      {...props}
    />,
  );
}

describe("ResultsView", () => {
  it("says when there's nothing ranked", () => {
    view({ voterCount: 0 });
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Ending credits");
    expect(screen.getByText("Beatoff #7 results")).toBeTruthy();
    expect(document.querySelector(".results-facts")!.textContent).toBe(
      "0 entries and 0 voters. Results published 30 December.",
    );
    expect(document.querySelector(".empty")!.textContent).toBe("No results.This edition has no ranked entries.");
    expect(screen.queryByRole("heading", { name: "Every entry" })).toBeNull();
  });

  it("builds the bill from the headliner down", () => {
    const ranked = [
      row("a", 1, { overall: 4.5, members: [member({ displayName: "Kaede" })] }),
      row("b", 2),
      row("c", 3, { overall: null }),
      row("d", 4),
      row("e", 9),
    ];
    view({ ranked, voterCount: 1 });
    expect(document.querySelector(".results-facts")!.textContent).toBe(
      "5 entries and 1 voter. Results published 30 December.",
    );

    const headliner = document.querySelector(".headliner")!;
    expect(within(headliner as HTMLElement).getByText("Winner")).toBeTruthy();
    expect(headliner.textContent).toContain("“Song a”");
    expect(headliner.textContent).toContain("4.50 overall");
    expect(within(headliner as HTMLElement).getByRole("img", { name: "Team a: Kaede" })).toBeTruthy();

    const support = [...document.querySelectorAll(".support .act-meta")].map((e) => e.textContent);
    expect(support).toEqual(["2nd with “Song b”, 4.80", "3rd with “Song c”"]);
    expect(document.querySelector(".tier-2")!.textContent).toBe("4thTeam d");
    expect(document.querySelector(".tier-3")!.textContent).toBe("9thTeam e");

    // The last act lights first.
    const delay = (id: string) =>
      [...document.querySelectorAll<HTMLElement>(".lineup-act")]
        .find((li) => li.textContent!.includes(`Team ${id}`))!
        .style.getPropertyValue("--i");
    expect(["e", "d", "c", "b", "a"].map(delay)).toEqual(["0", "1", "2", "3", "4"]);
  });

  it("shows joint winners and skips empty tiers", () => {
    view({ ranked: [row("a", 1, { overall: null }), row("b", 1)], voterCount: 3 });
    expect(screen.getAllByText("Joint winner")).toHaveLength(2);
    expect(document.querySelector(".headliner")!.textContent).not.toContain("overall ");
    expect(document.querySelectorAll(".act-score")).toHaveLength(1);
    expect(document.querySelector(".support")).toBeNull();
    expect(document.querySelector(".undercard")).toBeNull();
    expect(document.querySelector(".results-facts")!.textContent).toContain("2 entries and 3 voters.");
  });

  it("orders awards by criterion, unknown ones last", () => {
    view({
      ranked: [row("a", 1), row("b", 2)],
      awards: [
        { id: "x", label: "Best vibe", entryId: "a", score: 4, criterionId: "c2" },
        { id: "y", label: "Crowd favourite", entryId: "b", score: null, criterionId: null },
        { id: "z", label: "Best mix", entryId: "b", score: 4.25, criterionId: "c1" },
        { id: "w", label: "Lost entry", entryId: "gone", score: 1 },
      ],
    });
    const awards = [...document.querySelectorAll(".award")];
    expect(awards.map((a) => a.querySelector("h3")!.textContent)).toEqual([
      "Best mix",
      "Best vibe",
      "Crowd favourite",
      "Lost entry",
    ]);
    expect(awards.map((a) => a.querySelector(".award-score")!.textContent)).toEqual([
      "“Song b” scored 4.25",
      "“Song a” scored 4.00",
      "“Song b”",
      "“” scored 1.00",
    ]);
    expect(awards[3].querySelector(".award-team")!.textContent).toBe("");
  });

  it("lists every entry with scores, team, notes and comments", () => {
    const ranked = [
      row("a", 1, {
        notes: "Thanks to our mums.",
        members: [
          member({ membershipId: "m1", personId: "p1", displayName: "Kaede", roles: ["guitar", "vocals"] }),
          member({ membershipId: "m2", personId: "p2", displayName: "Ruu" }),
        ],
      }),
      row("b", 4, { overall: null, criterionScores: { c1: 2 } }),
    ];
    view({
      ranked,
      comments: [
        { entryId: "a", body: "Loved it", author: "Mio" },
        { entryId: "a", body: "Huge", author: null },
      ],
    });
    expect(screen.getByText("Scores are averages from 0 to 5")).toBeTruthy();
    const rows = [...document.querySelectorAll<HTMLDetailsElement>(".score-row")];
    expect(rows.map((r) => [r.className, r.open])).toEqual([
      ["score-row podium", false],
      ["score-row", false],
    ]);
    expect([...rows[0].querySelectorAll(".sr-num")].map((n) => n.textContent)).toEqual([
      "★4.00Highest Mix score",
      "★3.50Highest Vibe score",
    ]);
    expect([...rows[1].querySelectorAll(".sr-num, .sr-overall")].map((n) => n.textContent)).toEqual(["2.00", "–", "–"]);

    const team = [...rows[0].querySelectorAll(".sr-member")].map((m) => m.textContent);
    expect(team).toEqual(["Kaede (guitar, vocals)", "Ruu"]);
    expect(within(rows[0]).getByRole("link", { name: "Kaede" }).getAttribute("href")).toBe("/people/p1");
    expect(rows[0].querySelector(".sr-notes")!.textContent).toBe("Thanks to our mums.");
    expect([...rows[0].querySelectorAll("cite")].map((c) => c.textContent)).toEqual(["Mio", "Anonymous"]);
    expect(within(rows[0]).getByRole("link", { name: "Open the entry page" }).getAttribute("href")).toBe("/entries/a");
    expect(rows[1].querySelector(".sr-notes")).toBeNull();
    expect(rows[1].querySelector(".comments-title")).toBeNull();
  });

  it("drops the score note without criteria, and labels a preview", () => {
    view({ ranked: [row("a", 1)], criteria: [], preview: true, voterCount: 2 });
    expect(screen.queryByText("Scores are averages from 0 to 5")).toBeNull();
    expect(document.querySelector(".results-facts")!.textContent).toBe(
      "1 entry and 2 voters. Preview: only organizers can see this until results are published.",
    );
  });

  it("leaves out the publish date when there isn't one", () => {
    view({ ranked: [row("a", 1)], edition: { ...edition, resultsPublishedAt: null } });
    expect(document.querySelector(".results-facts")!.textContent).toBe("1 entry. ");
  });

  it("highlights lower-ranked category standouts with a star, underlined score, and tooltip, breaking ties by overall", () => {
    const ranked = [
      row("a", 1, { overall: 4.5, criterionScores: { c1: 4.5, c2: 4.5 } }),
      row("b", 2, { overall: 4.0, criterionScores: { c1: 4.5, c2: 3.5 } }),
      row("c", 3, { overall: 3.8, criterionScores: { c1: 3.0, c2: 4.9 } }),
    ];
    view({ ranked });
    const rows = [...document.querySelectorAll<HTMLDetailsElement>(".score-row")];
    // Row a wins c1 tie-break via higher overall, is #1 overall so its overall score is highlighted as winner.
    expect(rows[0].querySelector(".sr-title .sr-star")).toBeNull();
    expect(rows[0].querySelector(".sr-standout-score")!.textContent).toBe("★4.50");
    expect(rows[0].querySelector(".sr-overall .sr-standout-score")!.textContent).toBe("★4.50");
    expect(rows[0].querySelector(".sr-overall [role='tooltip']")!.textContent).toBe("Highest overall · Winner");
    // Row b tied on c1 with lower overall -> no standout highlight.
    expect(rows[1].querySelector(".sr-star")).toBeNull();
    // Row c finished 3rd overall but led c2 -> star next to title + underlined score + tooltips.
    expect(rows[2].querySelector(".sr-title .sr-star")).toBeTruthy();
    expect(rows[2].querySelector(".sr-title [role='tooltip']")!.textContent).toBe("Top score in Vibe");
    expect(rows[2].querySelector(".sr-standout-score")!.textContent).toBe("★4.90");
    expect(rows[2].querySelector(".sr-num [role='tooltip']")!.textContent).toBe("Highest Vibe score");
  });

  it("renders the edition poster header when posterUrl is set and highlights joint winners' overall scores", () => {
    view({
      edition: {
        ...edition,
        posterUrl: "/posters/beatoff-7.jpg",
        posterTitle: "After Hours",
        posterArtist: "@kienleese",
        posterArtistUrl: "https://instagram.com/kienleese",
      },
      ranked: [row("a", 1, { overall: 4.6 }), row("b", 1, { overall: 4.6 })],
    });
    expect(screen.getByRole("button", { name: "View full poster for Beatoff #7" })).toBeTruthy();
    const tips = [...document.querySelectorAll(".sr-overall [role='tooltip']")].map((t) => t.textContent);
    expect(tips).toEqual(["Joint highest overall · Winner", "Joint highest overall · Winner"]);
  });

  it("notes weighted overall without exposing per-category weights in the scoreboard header", () => {
    view({
      criteria: [criterion("c1", "Theme", 1.4), criterion("c2", "Mix", 0.9)],
      ranked: [row("a", 1, { overall: 4.5, criterionScores: { c1: 5, c2: 4 } })],
    });
    expect(screen.getByText("Scores are averages from 0 to 5 · Overall is weighted")).toBeTruthy();
    const header = document.querySelector(".scoreboard-head")!.textContent;
    expect(header).toContain("Theme");
    expect(header).toContain("Mix");
    expect(header).not.toContain("1.4×");
    expect(header).not.toContain("0.9×");
  });

  it("caps comments in each expanded row and links to the entry page via Show more", () => {
    view({
      ranked: [row("a", 1)],
      comments: [
        { entryId: "a", body: "One", author: "JoseLuRu" },
        { entryId: "a", body: "Two", author: null },
        { entryId: "a", body: "Three", author: null },
        { entryId: "a", body: "Four", author: null },
        { entryId: "a", body: "Five", author: null },
      ],
    });
    const rowEl = document.querySelector<HTMLDetailsElement>(".score-row")!;
    expect(rowEl.querySelectorAll("blockquote")).toHaveLength(3);
    const showMore = within(rowEl).getByRole("link", { name: "Show more (2 more)" });
    expect(showMore.getAttribute("href")).toBe("/entries/a#comments");
  });
});
