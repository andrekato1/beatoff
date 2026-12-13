// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MARQUEE_KEY } from "@/lib/intro";
import { SiteHeader } from "./SiteHeader";

let mockPathname = "/";
let mockLenis: { scrollTo: ReturnType<typeof vi.fn> } | undefined = undefined;
vi.mock("next/navigation", () => ({
  usePathname: () => mockPathname,
}));
vi.mock("lenis/react", () => ({
  useLenis: () => mockLenis,
}));

type ObserverCb = (entries: { isIntersecting: boolean }[]) => void;
let observerCb: ObserverCb | null = null;
const observeMock = vi.fn();
const disconnectMock = vi.fn();

class FakeIntersectionObserver {
  constructor(cb: ObserverCb) {
    observerCb = cb;
  }
  observe = observeMock;
  disconnect = disconnectMock;
}

beforeEach(() => {
  mockPathname = "/";
  mockLenis = undefined;
  observerCb = null;
  observeMock.mockClear();
  disconnectMock.mockClear();
  vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
  delete document.documentElement.dataset.marquee;
  delete document.documentElement.dataset.marqueeAnimate;
  window.localStorage.removeItem(MARQUEE_KEY);
});

describe("SiteHeader", () => {
  it("hides the sidebar brand while the home hero logo is visible and smoothly reveals it when scrolled past", () => {
    const hero = document.createElement("div");
    hero.setAttribute("data-home-hero-logo", "");
    document.body.appendChild(hero);

    const { container } = render(
      <SiteHeader current={{ number: 4, slug: "beatoff-4", theme: "Midnight" }} user={null} organizer={false} />,
    );
    const brand = container.querySelector("[data-sidebar-brand]")!;
    expect(brand.getAttribute("data-visible")).toBe("false");
    expect(brand.querySelector("svg .brand-pulse-wave")).toBeTruthy();
    expect(brand.textContent).toContain("a JLR event");
    expect(observeMock).toHaveBeenCalledWith(hero);

    act(() => {
      observerCb!([{ isIntersecting: false }]);
    });
    expect(brand.getAttribute("data-visible")).toBe("true");

    act(() => {
      observerCb!([{ isIntersecting: true }]);
    });
    expect(brand.getAttribute("data-visible")).toBe("false");
  });

  it("shows the brand immediately on non-home routes and falls back when no hero element mounts on /", () => {
    mockPathname = "/archive";
    const { container, unmount } = render(<SiteHeader current={null} user={null} organizer={false} />);
    expect(container.querySelector("[data-sidebar-brand]")!.getAttribute("data-visible")).toBe("true");
    expect(observeMock).not.toHaveBeenCalled();
    unmount();

    // On / with delayed hero mount
    mockPathname = "/";
    let rafCb: FrameRequestCallback | null = null;
    vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
      rafCb = cb;
      return 1;
    });
    vi.stubGlobal("cancelAnimationFrame", vi.fn());

    const r1 = render(<SiteHeader current={null} user={null} organizer={false} />);
    const delayedHero = document.createElement("div");
    delayedHero.setAttribute("data-home-hero-logo", "");
    document.body.appendChild(delayedHero);
    act(() => rafCb!(0));
    expect(observeMock).toHaveBeenCalledWith(delayedHero);
    r1.unmount();
    delayedHero.remove();

    // On / with no hero element at all -> reveals brand after frame
    const r2 = render(<SiteHeader current={null} user={null} organizer={false} />);
    act(() => rafCb!(0));
    expect(r2.container.querySelector("[data-sidebar-brand]")!.getAttribute("data-visible")).toBe("true");
    r2.unmount();
  });

  it("toggles the mobile drawer menu for signed-out visitors and signed-in organizers and closes on Escape or backdrop", () => {
    mockPathname = "/archive";
    const { rerender } = render(
      <SiteHeader current={{ number: 4, slug: "beatoff-4", theme: "Midnight" }} user={null} organizer={false} />,
    );

    expect(screen.queryByRole("navigation", { name: "Mobile menu" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    const mobileNav = screen.getByRole("navigation", { name: "Mobile menu" });
    expect(mobileNav.textContent).toContain("Beatoff #4");
    expect(mobileNav.textContent).toContain("Midnight");
    expect(mobileNav.textContent).toContain("Archive");
    expect(mobileNav.textContent).toContain("Sign in with Discord");

    // Non-Escape key keeps it open, Escape closes it.
    fireEvent.keyDown(window, { key: "Enter" });
    expect(screen.getByRole("navigation", { name: "Mobile menu" })).toBeTruthy();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("navigation", { name: "Mobile menu" })).toBeNull();

    // Signed-in organizer sees Organize, profile, and Sign out inside mobile menu.
    rerender(
      <SiteHeader
        current={{ number: 4, slug: "beatoff-4", theme: "Midnight" }}
        user={{ id: "u1", displayName: "Sam", discordId: "123", avatar: null }}
        organizer={true}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    const orgMenu = screen.getByRole("navigation", { name: "Mobile menu" });
    expect(orgMenu.textContent).toContain("Organize");
    expect(orgMenu.textContent).toContain("Sam");
    expect(orgMenu.textContent).toContain("Sign out");

    // Clicking Close menu closes it.
    fireEvent.click(screen.getByRole("button", { name: "Close menu" }));
    expect(screen.queryByRole("navigation", { name: "Mobile menu" })).toBeNull();

    // Reopen and click a link inside the mobile menu to close via closeMenu.
    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    const navAgain = screen.getByRole("navigation", { name: "Mobile menu" });
    fireEvent.click(navAgain.querySelector('a[href="/archive"]')!);
    expect(screen.queryByRole("navigation", { name: "Mobile menu" })).toBeNull();
  });

  it("smooth-scrolls to the top when clicking the logo on the home page and navigates normally elsewhere", () => {
    const scrollToSpy = vi.spyOn(window, "scrollTo").mockImplementation(() => {});

    // On `/` without Lenis -> smooth window.scrollTo(0)
    mockPathname = "/";
    const { container, rerender } = render(<SiteHeader current={null} user={null} organizer={false} />);
    const desktopBrandLink = container.querySelector('[data-sidebar-brand] a[href="/"]')!;
    fireEvent.click(desktopBrandLink);
    expect(scrollToSpy).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });

    // On `/` with Lenis -> lenis.scrollTo(0)
    mockLenis = { scrollTo: vi.fn() };
    rerender(<SiteHeader current={null} user={null} organizer={false} />);
    fireEvent.click(container.querySelector('[data-sidebar-brand] a[href="/"]')!);
    expect(mockLenis.scrollTo).toHaveBeenCalledWith(0);

    // Off `/` -> does not hijack navigation to `/`
    scrollToSpy.mockClear();
    mockLenis.scrollTo.mockClear();
    mockPathname = "/archive";
    rerender(<SiteHeader current={null} user={null} organizer={false} />);
    fireEvent.click(container.querySelector('[data-sidebar-brand] a[href="/"]')!);
    expect(scrollToSpy).not.toHaveBeenCalled();
    expect(mockLenis.scrollTo).not.toHaveBeenCalled();

    scrollToSpy.mockRestore();
  });

  it("collapses and restores the vertical sidebar marquee persistently on click", () => {
    const first = render(<SiteHeader current={null} user={null} organizer={false} />);
    const toggle = screen.getByRole("button", { name: "Hide sidebar marquee" });
    expect(toggle.getAttribute("aria-expanded")).toBe("true");

    fireEvent.click(toggle);
    expect(document.documentElement.dataset.marquee).toBe("collapsed");
    expect(window.localStorage.getItem(MARQUEE_KEY)).toBe("1");
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(toggle.getAttribute("aria-label")).toBe("Show sidebar marquee");
    first.unmount();

    // Persists collapsed state across remount/reload even when dataset isn't pre-set.
    delete document.documentElement.dataset.marquee;
    render(<SiteHeader current={null} user={null} organizer={false} />);
    const restored = screen.getByRole("button", { name: "Show sidebar marquee" });
    expect(restored.getAttribute("aria-expanded")).toBe("false");
    expect(document.documentElement.dataset.marquee).toBe("collapsed");

    // Clicking again restores the marquee.
    fireEvent.click(restored);
    expect(document.documentElement.dataset.marquee).toBeUndefined();
    expect(window.localStorage.getItem(MARQUEE_KEY)).toBeNull();
    expect(restored.getAttribute("aria-expanded")).toBe("true");
  });
});
