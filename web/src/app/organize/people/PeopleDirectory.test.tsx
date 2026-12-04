// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { PeopleDirectory, type PersonRow } from "./PeopleDirectory";

afterEach(cleanup);

const PEOPLE: PersonRow[] = [
  { id: "p1", displayName: "Another", userId: null, discordId: null, avatar: null, username: null, credits: 1 },
  { id: "p2", displayName: "Guest", userId: null, discordId: null, avatar: null, username: null, credits: 2 },
  { id: "p3", displayName: "Kaede", userId: "u1", discordId: "1", avatar: null, username: "kaede", credits: 1 },
  { id: "p4", displayName: "Quiet", userId: "u2", discordId: "2", avatar: null, username: "quiet_acc", credits: 0 },
];

describe("PeopleDirectory", () => {
  it("filters name-only credits and Discord accounts by display name or @username, and clears cleanly", () => {
    render(<PeopleDirectory people={PEOPLE} />);

    expect(screen.getByRole("heading", { name: "Name-only credits (2)" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Discord accounts (2)" })).toBeTruthy();

    const search = screen.getByRole("searchbox", { name: "Filter people" }) as HTMLInputElement;
    fireEvent.change(search, { target: { value: "@quiet" } });
    expect(screen.getByRole("heading", { name: "Name-only credits (0)" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Discord accounts (1)" })).toBeTruthy();
    expect(screen.getByText("Quiet")).toBeTruthy();

    fireEvent.change(search, { target: { value: "guest" } });
    expect(screen.getByRole("heading", { name: "Name-only credits (1)" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Discord accounts (0)" })).toBeTruthy();

    fireEvent.change(search, { target: { value: "nobody_here" } });
    expect(screen.getByText("No people match “nobody_here”.")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Clear filter" }));
    expect(search.value).toBe("");
    expect(screen.getByRole("heading", { name: "Name-only credits (2)" })).toBeTruthy();
  });
});
