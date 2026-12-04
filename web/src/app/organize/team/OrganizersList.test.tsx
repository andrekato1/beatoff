// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { OrganizersList, type OrganizerUserRow } from "./OrganizersList";

afterEach(cleanup);

const USERS: OrganizerUserRow[] = [
  {
    id: "u1",
    displayName: "Amy",
    username: "amy",
    discordId: "1",
    avatar: null,
    siteRole: "owner",
    isGuildMember: true,
  },
  {
    id: "u2",
    displayName: "Mio",
    username: "mio_dev",
    discordId: "2",
    avatar: null,
    siteRole: "organizer",
    isGuildMember: true,
  },
  {
    id: "u3",
    displayName: "Bo",
    username: "bo",
    discordId: "3",
    avatar: null,
    siteRole: "member",
    isGuildMember: false,
  },
];

describe("OrganizersList", () => {
  it("filters members by display name or @username, shows an empty state, and clears", () => {
    render(<OrganizersList users={USERS} meId="u1" />);

    expect(screen.getAllByRole("listitem")).toHaveLength(3);

    const search = screen.getByRole("searchbox", { name: "Filter members" }) as HTMLInputElement;
    fireEvent.change(search, { target: { value: "@mio" } });
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    expect(screen.getByText("Mio")).toBeTruthy();

    fireEvent.change(search, { target: { value: "bo" } });
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    expect(screen.getByText("Bo")).toBeTruthy();

    fireEvent.change(search, { target: { value: "zzzzz" } });
    expect(screen.getByText("No members match “zzzzz”.")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Clear filter" }));
    expect(search.value).toBe("");
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
  });
});
