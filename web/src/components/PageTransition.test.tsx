// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Providers } from "@/app/providers";
import { isFullscreenRoute, PageTransition, routeLabel, shouldTransition } from "./PageTransition";

const nav = vi.hoisted(() => ({ push: vi.fn(), pathname: "/" }));
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  useRouter: () => ({ push: nav.push }),
  usePathname: () => nav.pathname,
}));

class NoopObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

function stubReducedMotion(reduce: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      matches: reduce && query.includes("reduce"),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
    })),
  );
}

/** A real anchor in the document, so the click bubbles like a user's. */
function link(href: string, attrs: Record<string, string> = {}) {
  const a = document.createElement("a");
  a.href = href;
  for (const [k, v] of Object.entries(attrs)) a.setAttribute(k, v);
  a.textContent = "Go";
  document.body.append(a);
  return a;
}

const here = new URL("http://localhost:3000/");
const click = (init: MouseEventInit = {}) =>
  new MouseEvent("click", { bubbles: true, cancelable: true, button: 0, ...init });

beforeEach(() => {
  nav.push.mockReset();
  nav.pathname = "/";
  stubReducedMotion(false);
  vi.stubGlobal("ResizeObserver", NoopObserver);
  vi.stubGlobal("scrollTo", vi.fn());
});

afterEach(() => {
  cleanup();
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
});

describe("shouldTransition", () => {
  it("takes plain left clicks on links to other pages of the site", () => {
    expect(shouldTransition(click(), link("/archive"), here)).toBe(true);
    expect(shouldTransition(click(), link("/archive", { target: "_self" }), here)).toBe(true);
  });

  it("leaves every other click to the browser", () => {
    const handled = click();
    handled.preventDefault();
    expect(shouldTransition(handled, link("/archive"), here)).toBe(false);
    expect(shouldTransition(click({ button: 1 }), link("/archive"), here)).toBe(false);
    for (const key of ["metaKey", "ctrlKey", "shiftKey", "altKey"]) {
      expect(shouldTransition(click({ [key]: true }), link("/archive"), here)).toBe(false);
    }
    expect(shouldTransition(click(), link("/archive", { target: "_blank" }), here)).toBe(false);
    expect(shouldTransition(click(), link("/file.zip", { download: "" }), here)).toBe(false);
    expect(shouldTransition(click(), link("/archive", { "data-no-transition": "" }), here)).toBe(false);
    expect(shouldTransition(click(), link("https://discord.com/"), here)).toBe(false);
    expect(shouldTransition(click(), link("/auth/discord"), here)).toBe(false);
    expect(shouldTransition(click(), link("/#past"), here)).toBe(false);
  });
});

describe("routeLabel", () => {
  it("maps app routes to concise display titles", () => {
    expect(routeLabel("/")).toBe("Home");
    expect(routeLabel("/archive")).toBe("Archive");
    expect(routeLabel("/credits")).toBe("Credits");
    expect(routeLabel("/signin")).toBe("Sign in");
    expect(routeLabel("/me")).toBe("Profile");
    expect(routeLabel("/organize")).toBe("Editions");
    expect(routeLabel("/organize/people")).toBe("People");
    expect(routeLabel("/organize/team")).toBe("Organizers");
    expect(routeLabel("/organize/export")).toBe("Export");
    expect(routeLabel("/organize/audit")).toBe("Audit log");
    expect(routeLabel("/organize/editions/ed1")).toBe("Edition");
    expect(routeLabel("/organize/editions/ed1/preview")).toBe("Results preview");
    expect(routeLabel("/organize/other")).toBe("Organize");
    expect(routeLabel("/people/p1")).toBe("Profile");
    expect(routeLabel("/entries/e1")).toBe("Entry");
    expect(routeLabel("/invite/tok123")).toBe("Team invite");
    expect(routeLabel("/editions/beatoff-4")).toBe("Beatoff #4");
    expect(routeLabel("/editions/beatoff-4/vote")).toBe("Vote");
    expect(routeLabel("/editions/beatoff-4/vote/session")).toBe("Voting session");
    expect(routeLabel("/editions/beatoff-4/submit")).toBe("Submit");
    expect(routeLabel("/editions/beatoff-4/results")).toBe("Results");
    expect(routeLabel("/editions/winter-special")).toBe("winter special");
    expect(routeLabel("/custom-page")).toBe("custom page");
  });
});

describe("isFullscreenRoute", () => {
  it("matches only dedicated full-screen voting session routes", () => {
    expect(isFullscreenRoute("/editions/beatoff-4/vote/session")).toBe(true);
    expect(isFullscreenRoute("/editions/beatoff-4/vote")).toBe(false);
    expect(isFullscreenRoute("/archive")).toBe(false);
  });
});

describe("PageTransition", () => {
  it("covers the page with the destination label, navigates, then reveals the new page", async () => {
    const { rerender } = render(<PageTransition />);
    const a = link("/archive");
    const event = click();
    act(() => {
      a.dispatchEvent(event);
    });
    expect(event.defaultPrevented).toBe(true);
    expect(document.querySelector("[data-transition-overlay]")!.textContent).toBe("Archive");
    // A second click while the first is under way is ignored.
    fireEvent.click(link("/me"));
    await waitFor(() => expect(nav.push).toHaveBeenCalledWith("/archive", { scroll: false }), { timeout: 2000 });
    expect(nav.push).toHaveBeenCalledTimes(1);

    nav.pathname = "/archive";
    rerender(<PageTransition />);
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);

    // The same route rendering again doesn't replay the reveal.
    rerender(<PageTransition />);
    expect(window.scrollTo).toHaveBeenCalledTimes(1);
  });

  it("shows custom entry title and author subtitle when provided on the link", async () => {
    render(<PageTransition />);
    const a = link("/entries/e1", {
      "data-transition-title": "Platform 9",
      "data-transition-subtitle": "Velvet Capo",
    });
    act(() => {
      a.dispatchEvent(click());
    });
    const overlay = document.querySelector("[data-transition-overlay]")!;
    expect(overlay.textContent).toContain("Platform 9");
    expect(overlay.textContent).toContain("by Velvet Capo");
    await waitFor(() => expect(nav.push).toHaveBeenCalledWith("/entries/e1", { scroll: false }), { timeout: 2000 });
  });

  it("raises a full-viewport z-60 curtain when entering or exiting the full-screen voting session", async () => {
    render(<PageTransition />);
    const a = link("/editions/beatoff-4/vote/session");
    act(() => {
      a.dispatchEvent(click());
    });
    const overlay = document.querySelector("[data-transition-overlay]")!;
    expect(overlay.className).toContain("z-60");
    expect(overlay.className).toContain("inset-0");
    await waitFor(() => expect(nav.push).toHaveBeenCalledWith("/editions/beatoff-4/vote/session", { scroll: false }), {
      timeout: 2000,
    });
  });

  it("ignores clicks that aren't on a link, or that it shouldn't take", () => {
    render(<PageTransition />);
    fireEvent.click(document.body);
    act(() => {
      document.dispatchEvent(click());
    });
    const external = click();
    act(() => {
      link("https://discord.com/").dispatchEvent(external);
    });
    expect(external.defaultPrevented).toBe(false);
    expect(nav.push).not.toHaveBeenCalled();
  });

  it("jumps smooth scrolling to the top too", async () => {
    const { rerender } = render(
      <Providers>
        <PageTransition />
      </Providers>,
    );
    fireEvent.click(link("/archive"));
    await waitFor(() => expect(nav.push).toHaveBeenCalled(), { timeout: 2000 });
    nav.pathname = "/archive";
    rerender(
      <Providers>
        <PageTransition />
      </Providers>,
    );
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
  });

  it("stays out of the way for people who ask for less motion", () => {
    stubReducedMotion(true);
    render(<PageTransition />);
    const event = click();
    act(() => {
      link("/archive").dispatchEvent(event);
    });
    expect(event.defaultPrevented).toBe(false);
  });
});
