// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Providers } from "@/app/providers";
import { PageTransition, shouldTransition } from "./PageTransition";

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

describe("PageTransition", () => {
  it("covers the page, navigates, then reveals the new page", async () => {
    const { rerender } = render(<PageTransition />);
    const a = link("/archive");
    const event = click();
    act(() => {
      a.dispatchEvent(event);
    });
    expect(event.defaultPrevented).toBe(true);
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
