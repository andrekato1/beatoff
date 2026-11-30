// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NavLink } from "./NavLink";

const mocks = vi.hoisted(() => ({ pathname: "/" }));

vi.mock("next/navigation", () => ({
  usePathname: () => mocks.pathname,
}));

afterEach(cleanup);

describe("NavLink", () => {
  it("marks prefix-matching links active and leaves non-matching links inactive", () => {
    mocks.pathname = "/archive";
    render(
      <>
        <NavLink href="/archive" activeClassName="text-primary">
          Archive
        </NavLink>
        <NavLink href="/organize" activeClassName="text-primary">
          Organize
        </NavLink>
      </>,
    );
    const archive = screen.getByRole("link", { name: "Archive" });
    const organize = screen.getByRole("link", { name: "Organize" });
    expect(archive.getAttribute("aria-current")).toBe("page");
    expect(archive.className).toContain("text-primary");
    expect(organize.getAttribute("aria-current")).toBeNull();
    expect(organize.className).not.toContain("text-primary");
  });

  it("matches nested paths by prefix and respects exact + alsoMatchPrefix", () => {
    mocks.pathname = "/organize/editions/e1";
    render(
      <>
        <NavLink href="/organize" exact alsoMatchPrefix="/organize/editions" activeClassName="active-tab">
          Editions
        </NavLink>
        <NavLink href="/organize/people" exact activeClassName="active-tab">
          People
        </NavLink>
        <NavLink href="/organize" activeClassName="active-parent">
          Organize
        </NavLink>
      </>,
    );
    expect(screen.getByRole("link", { name: "Editions" }).getAttribute("aria-current")).toBe("page");
    expect(screen.getByRole("link", { name: "People" }).getAttribute("aria-current")).toBeNull();
    expect(screen.getByRole("link", { name: "Organize" }).getAttribute("aria-current")).toBe("page");
  });
});
