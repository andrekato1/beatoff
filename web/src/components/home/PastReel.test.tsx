// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ReelEntry } from "@/lib/data";
import {
  findNearestSlide,
  isFeedSnapped,
  parseYouTubeMuteMessage,
  PastReel,
  REEL_BATCH_SIZE,
  shouldSnapFeedIntoView,
} from "./PastReel";
import { PhasePreviewBar } from "./PhasePreviewBar";

const mocks = vi.hoisted(() => ({
  scrollTo: vi.fn(),
  resize: vi.fn(),
  destroy: vi.fn(),
  rootScrollTo: vi.fn(),
  lastLenisOptions: null as { virtualScroll?: () => boolean } | null,
  rootScrollCallback: null as
    ((lenis: { scrollTo: ReturnType<typeof vi.fn>; direction: number; isScrolling: boolean | string }) => void) | null,
  roCallback: null as (() => void) | null,
  ioCallback: null as ((entries: IntersectionObserverEntry[]) => void) | null,
}));

vi.mock("lenis", () => ({
  default: class MockLenis {
    constructor(options?: { virtualScroll?: () => boolean }) {
      mocks.lastLenisOptions = options ?? null;
    }
    scrollTo = mocks.scrollTo;
    resize = mocks.resize;
    destroy = mocks.destroy;
  },
}));

vi.mock("lenis/react", () => ({
  useLenis: (
    cb?: (lenis: { scrollTo: ReturnType<typeof vi.fn>; direction: number; isScrolling: boolean | string }) => void,
  ) => {
    if (cb) mocks.rootScrollCallback = cb;
    return undefined;
  },
}));

class MockResizeObserver {
  constructor(cb: () => void) {
    mocks.roCallback = cb;
  }
  observe() {}
  unobserve() {}
  disconnect() {}
}

class MockIntersectionObserver {
  constructor(cb: (entries: IntersectionObserverEntry[]) => void) {
    mocks.ioCallback = cb;
  }
  observe() {}
  unobserve() {}
  disconnect() {}
}

function makeReelEntry(n: number, over: Partial<ReelEntry> = {}): ReelEntry {
  return {
    id: `e${n}`,
    title: `Track ${n}`,
    teamName: `Team ${n}`,
    youtubeId: `vid${String(n).padStart(8, "0")}`,
    embeddable: true,
    editionNumber: 3,
    editionSlug: "beatoff-3",
    editionTheme: "Last Train",
    editionCommunity: null,
    placement: n === 1 ? 1 : n === 2 ? 2 : null,
    members:
      n === 1
        ? [
            {
              membershipId: "m1",
              personId: "p1",
              displayName: "Kaede",
              roles: ["guitar"],
              userId: null,
              discordId: null,
              avatar: null,
              conflictApprovedBy: null,
            },
          ]
        : [],
    ...over,
  };
}

function stubMedia(opts: { reduce?: boolean; finePointer?: boolean } = {}) {
  const { reduce = false, finePointer = false } = opts;
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      matches: (reduce && query.includes("reduce")) || (finePointer && query.includes("pointer: fine")),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
    })),
  );
}

function stubReducedMotion(reduce: boolean) {
  stubMedia({ reduce });
}

/** Gives jsdom slides synthetic vertical positions so scroll calculations work. */
function layoutSlides(wrapper: HTMLElement, height = 700) {
  const content = wrapper.firstElementChild as HTMLElement;
  Object.defineProperty(wrapper, "clientHeight", { value: height, configurable: true });
  [...content.children].forEach((child, i) => {
    Object.defineProperty(child, "offsetTop", { value: i * height, configurable: true });
    Object.defineProperty(child, "offsetHeight", { value: height, configurable: true });
  });
  return content;
}

function fireIntersection(intersectionRatio: number, top = 0, isIntersecting = intersectionRatio > 0) {
  act(() => {
    mocks.ioCallback?.([
      {
        isIntersecting,
        intersectionRatio,
        boundingClientRect: { top } as DOMRectReadOnly,
      } as IntersectionObserverEntry,
    ]);
  });
}

beforeEach(() => {
  stubReducedMotion(false);
  vi.stubGlobal("ResizeObserver", MockResizeObserver);
  vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
  mocks.scrollTo.mockReset();
  mocks.resize.mockReset();
  mocks.destroy.mockReset();
  mocks.rootScrollTo.mockReset();
  mocks.rootScrollCallback = null;
  mocks.roCallback = null;
  mocks.ioCallback = null;
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  delete (window as { onscrollend?: unknown }).onscrollend;
});

describe("findNearestSlide", () => {
  it("returns 0 for an empty list and finds the closest slide otherwise", () => {
    const wrapper = document.createElement("div");
    const content = document.createElement("div");
    wrapper.append(content);
    expect(findNearestSlide(wrapper, content)).toBe(0);

    content.append(document.createElement("div"), document.createElement("div"), document.createElement("div"));
    layoutSlides(wrapper, 400);
    Object.defineProperty(wrapper, "scrollTop", { value: 420, configurable: true, writable: true });
    expect(findNearestSlide(wrapper, content)).toBe(1);
    wrapper.scrollTop = 780;
    expect(findNearestSlide(wrapper, content)).toBe(2);
  });
});

describe("parseYouTubeMuteMessage", () => {
  it("extracts muted state from YouTube infoDelivery/initialDelivery payloads and ignores others", () => {
    expect(parseYouTubeMuteMessage(JSON.stringify({ event: "infoDelivery", info: { muted: false, volume: 80 } }))).toBe(
      false,
    );
    expect(parseYouTubeMuteMessage(JSON.stringify({ event: "initialDelivery", info: { muted: true } }))).toBe(true);
    expect(parseYouTubeMuteMessage({ event: "infoDelivery", info: { muted: false, volume: 0 } })).toBe(true);
    expect(parseYouTubeMuteMessage({ event: "infoDelivery", info: { volume: 0 } })).toBe(true);
    expect(parseYouTubeMuteMessage({ event: "infoDelivery", info: { volume: 50 } })).toBe(false);
    expect(parseYouTubeMuteMessage({ event: "infoDelivery", info: { playerState: 1 } })).toBeNull();
    expect(parseYouTubeMuteMessage({ event: "onReady", info: { muted: false } })).toBeNull();
    expect(parseYouTubeMuteMessage("not-json")).toBeNull();
    expect(parseYouTubeMuteMessage(null)).toBeNull();
  });
});

describe("isFeedSnapped", () => {
  it("returns true only when the feed sits flush within tolerance", () => {
    expect(isFeedSnapped(0)).toBe(true);
    expect(isFeedSnapped(8)).toBe(true);
    expect(isFeedSnapped(-8)).toBe(true);
    expect(isFeedSnapped(9)).toBe(false);
    expect(isFeedSnapped(-9)).toBe(false);
    expect(isFeedSnapped(250)).toBe(false);
  });
});

describe("shouldSnapFeedIntoView", () => {
  it("snaps only once at least 70% of the feed is in view from above or the footer, and never when leaving upward", () => {
    expect(shouldSnapFeedIntoView(200, 800, 1)).toBe(true); // 75% visible
    expect(shouldSnapFeedIntoView(240, 800, 1)).toBe(true); // exactly 70% visible
    expect(shouldSnapFeedIntoView(300, 800, 1)).toBe(false); // 62.5% visible -> too early
    expect(shouldSnapFeedIntoView(0, 800, 1)).toBe(false);
    // Climbing up from the footer (feed top sits slightly above viewport top): snaps back flush.
    expect(shouldSnapFeedIntoView(-70, 800, -1)).toBe(true);
    expect(shouldSnapFeedIntoView(-300, 800, -1)).toBe(false);
    // Leaving upward once flush (topOffset >= -4): does not yank back.
    expect(shouldSnapFeedIntoView(0, 800, -1)).toBe(false);
    expect(shouldSnapFeedIntoView(40, 800, -1)).toBe(false);
    // Invalid height or stationary scroll.
    expect(shouldSnapFeedIntoView(100, 0, 1)).toBe(false);
    expect(shouldSnapFeedIntoView(100, 800, 0)).toBe(false);
  });
});

describe("PastReel", () => {
  it("renders Hugeicons controls, syncs mute with YouTube player events, and navigates cleanly to the archive CTA", () => {
    const entries = [makeReelEntry(1), makeReelEntry(2), makeReelEntry(3, { embeddable: false })];
    render(<PastReel initialEntries={entries} />);
    const wrapper = screen.getByRole("group", { name: "Past Beatoff videos" });
    layoutSlides(wrapper, 700);

    // No position indicator dots, uses SVG icons instead of emojis.
    expect(screen.queryByRole("navigation", { name: "Choose a video" })).toBeNull();
    expect(screen.getByRole("button", { name: "Unmute video" }).querySelector("svg")).not.toBeNull();
    expect(screen.getByText("#1 Winner")).toBeTruthy();
    expect(screen.getByText("#2")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Watch on YouTube" })).toBeTruthy();

    // Toggling mute before any iframe mounts updates state cleanly without throwing.
    fireEvent.click(screen.getByRole("button", { name: "Unmute video" }));
    fireEvent.click(screen.getByRole("button", { name: "Mute video" }));

    // Entering full focus (>= 0.75) mounts the muted autoplay iframe and sends the YouTube listening handshake on load.
    fireIntersection(0.8);
    const iframe = document.querySelector("iframe")!;
    expect(iframe.src).toContain("autoplay=1&mute=1&enablejsapi=1");
    const postSpy = vi.fn();
    Object.defineProperty(iframe, "contentWindow", { value: { postMessage: postSpy }, configurable: true });
    fireEvent.load(iframe);
    expect(postSpy).toHaveBeenCalledWith(
      JSON.stringify({ event: "listening", id: 1, channel: "widget" }),
      "https://www.youtube-nocookie.com",
    );

    // Clicking YouTube's own unmute control sends a postMessage that flips our button to "Mute video".
    act(() => {
      window.dispatchEvent(
        new MessageEvent("message", {
          origin: "https://other.example",
          data: JSON.stringify({ event: "infoDelivery", info: { muted: false } }),
        }),
      );
    });
    expect(screen.getByRole("button", { name: "Unmute video" })).toBeTruthy();

    act(() => {
      window.dispatchEvent(
        new MessageEvent("message", {
          origin: "https://www.youtube-nocookie.com",
          data: JSON.stringify({ event: "infoDelivery", info: { muted: false, volume: 100 } }),
        }),
      );
      window.dispatchEvent(
        new MessageEvent("message", {
          origin: "https://www.youtube-nocookie.com",
          data: JSON.stringify({ event: "onReady" }),
        }),
      );
    });
    expect(screen.getByRole("button", { name: "Mute video" })).toBeTruthy();

    // Clicking our button mutes and unmutes via postMessage (sending setVolume(100) on unmute).
    fireEvent.click(screen.getByRole("button", { name: "Mute video" }));
    expect(postSpy).toHaveBeenLastCalledWith(
      JSON.stringify({ event: "command", func: "mute", args: [] }),
      "https://www.youtube-nocookie.com",
    );
    fireEvent.click(screen.getByRole("button", { name: "Unmute video" }));
    expect(postSpy).toHaveBeenCalledWith(
      JSON.stringify({ event: "command", func: "unMute", args: [] }),
      "https://www.youtube-nocookie.com",
    );
    expect(postSpy).toHaveBeenLastCalledWith(
      JSON.stringify({ event: "command", func: "setVolume", args: [100] }),
      "https://www.youtube-nocookie.com",
    );

    // Stepping to slide 2 mounts it unmuted (mute=0), disables CSS snap mid-flight, and restores it onComplete.
    const nextBtn = screen.getByRole("button", { name: "Next video" }) as HTMLButtonElement;
    const prevBtn = screen.getByRole("button", { name: "Previous video" }) as HTMLButtonElement;
    fireEvent.click(nextBtn);
    expect(wrapper.style.scrollSnapType).toBe("none");
    const call = mocks.scrollTo.mock.calls.at(-1)!;
    expect(call[0]).toBe(700);
    expect(call[1].easing(0.5)).toBeCloseTo(0.875);
    call[1].onComplete();
    expect(wrapper.style.scrollSnapType).toBe("");
    expect(document.querySelector("iframe")!.src).toContain("autoplay=1&mute=0");

    // Stepping to the archive CTA slide disables Next and moves focus to Previous.
    fireEvent.click(nextBtn);
    nextBtn.focus();
    fireEvent.click(nextBtn);
    expect(nextBtn.disabled).toBe(true);
    expect(document.activeElement).toBe(prevBtn);
    expect(screen.getByRole("status").textContent).toBe("End of feed. See the full archive.");

    // Stepping back to slide 0 redirects focus to Next.
    stubReducedMotion(true);
    fireEvent.click(prevBtn);
    fireEvent.click(prevBtn);
    prevBtn.focus();
    fireEvent.click(prevBtn);
    expect(prevBtn.disabled).toBe(true);
    expect(document.activeElement).toBe(nextBtn);

    // Resize keeps the active slide aligned; Shuffle resets cleanly.
    act(() => {
      mocks.roCallback?.();
    });
    fireEvent.click(screen.getByRole("button", { name: "Shuffle feed" }));
    expect(screen.getByRole("status").textContent).toBe("Feed shuffled.");
  });

  it("snaps the outer page onto the feed from both above and the footer, respecting cooldown and mobile offset", () => {
    vi.useFakeTimers();
    render(<PastReel initialEntries={[makeReelEntry(1), makeReelEntry(2)]} />);
    const section = screen.getByRole("region", { name: "Past entries video feed" });
    Object.defineProperty(section, "clientHeight", { value: 800, configurable: true });
    let currentTop = 200; // 75% of 800px feed in view
    section.getBoundingClientRect = () => ({ top: currentTop }) as DOMRect;
    Object.defineProperty(window, "innerWidth", { value: 1280, configurable: true });

    const fireRootScroll = (direction: number, isScrolling: boolean | string = "smooth") => {
      act(() => {
        mocks.rootScrollCallback?.({ scrollTo: mocks.rootScrollTo, direction, isScrolling });
      });
    };

    // Idle callback does nothing.
    fireRootScroll(1, false);
    expect(mocks.rootScrollTo).not.toHaveBeenCalled();

    // Scrolling down into the feed from above snaps flush (offset 0 on desktop).
    fireRootScroll(1);
    expect(mocks.rootScrollTo).toHaveBeenCalledTimes(1);
    expect(mocks.rootScrollTo.mock.calls[0][1]).toMatchObject({ offset: 0, lock: true });

    // Cooldown prevents re-triggering mid-animation.
    fireRootScroll(1);
    expect(mocks.rootScrollTo).toHaveBeenCalledTimes(1);

    // Scrolling up while already flush/above does not snap.
    vi.advanceTimersByTime(700);
    currentTop = 20;
    fireRootScroll(-1);
    expect(mocks.rootScrollTo).toHaveBeenCalledTimes(1);

    // Scrolling up from the footer (top < -4) snaps right back flush with mobile -56 offset.
    Object.defineProperty(window, "innerWidth", { value: 390, configurable: true });
    currentTop = -20; // topOffset = -20 - 56 = -76
    fireRootScroll(-1);
    expect(mocks.rootScrollTo).toHaveBeenCalledTimes(2);
    expect(mocks.rootScrollTo.mock.calls[1][1]).toMatchObject({ offset: -56, lock: true });
  });

  it("locks inner scroll until snapped, steps one slide per wheel gesture, passes upward scroll at slide 0, and blocks downward overscroll at the end", () => {
    vi.useFakeTimers();
    Object.defineProperty(window, "innerWidth", { value: 1280, configurable: true });
    render(<PastReel initialEntries={[makeReelEntry(1), makeReelEntry(2)]} />);
    const section = screen.getByRole("region", { name: "Past entries video feed" });
    const wrapper = screen.getByRole("group", { name: "Past Beatoff videos" });
    layoutSlides(wrapper, 700);

    // Before the feed is snapped flush, wheel gestures pass through to the outer page and native inner scroll is locked.
    expect(mocks.lastLenisOptions?.virtualScroll?.()).toBe(false);
    let sectionTop = 320;
    section.getBoundingClientRect = () => ({ top: sectionTop }) as DOMRect;
    expect(wrapper.className).toContain("overflow-y-hidden");

    const beforeSnapDown = new WheelEvent("wheel", { deltaY: 60, cancelable: true });
    wrapper.dispatchEvent(beforeSnapDown);
    expect(beforeSnapDown.defaultPrevented).toBe(false);
    expect(mocks.scrollTo).not.toHaveBeenCalled();

    // Once snapped flush, inner overflow unlocks and discrete wheel stepping takes over.
    sectionTop = 0;
    act(() => {
      mocks.rootScrollCallback?.({ scrollTo: mocks.rootScrollTo, direction: 1, isScrolling: false });
    });
    expect(wrapper.className).toContain("overflow-y-auto");
    expect(wrapper.className).not.toContain("overscroll-y-contain");

    // Tiny noise delta is ignored.
    const tiny = new WheelEvent("wheel", { deltaY: 2, cancelable: true });
    wrapper.dispatchEvent(tiny);
    expect(tiny.defaultPrevented).toBe(false);

    // Upward wheel on slide 0 passes through so the outer page can scroll back up.
    const upAtZero = new WheelEvent("wheel", { deltaY: -80, cancelable: true });
    wrapper.dispatchEvent(upAtZero);
    expect(upAtZero.defaultPrevented).toBe(false);

    // Downward wheel steps cleanly to slide 1; a second wheel within cooldown is swallowed without skipping.
    const down1 = new WheelEvent("wheel", { deltaY: 40, cancelable: true });
    act(() => {
      wrapper.dispatchEvent(down1);
    });
    expect(down1.defaultPrevented).toBe(true);
    expect(mocks.scrollTo).toHaveBeenCalledTimes(1);
    expect(mocks.scrollTo).toHaveBeenLastCalledWith(700, expect.objectContaining({ lock: true }));
    expect(wrapper.className).toContain("overscroll-y-contain");

    const burst = new WheelEvent("wheel", { deltaY: 40, cancelable: true });
    wrapper.dispatchEvent(burst);
    expect(burst.defaultPrevented).toBe(true);
    expect(mocks.scrollTo).toHaveBeenCalledTimes(1);

    // After cooldown, wheeling down reaches the archive CTA slide (index 2), and further down-scroll is blocked.
    vi.advanceTimersByTime(600);
    wrapper.dispatchEvent(new WheelEvent("wheel", { deltaY: 40, cancelable: true }));
    expect(mocks.scrollTo).toHaveBeenLastCalledWith(1400, expect.objectContaining({ lock: true }));

    vi.advanceTimersByTime(600);
    const pastEnd = new WheelEvent("wheel", { deltaY: 80, cancelable: true });
    wrapper.dispatchEvent(pastEnd);
    expect(pastEnd.defaultPrevented).toBe(true);
    expect(mocks.scrollTo).toHaveBeenCalledTimes(2);
  });

  it("loads 6 entries initially and automatically appends the next batch near the end before showing the archive CTA", () => {
    const many = Array.from({ length: REEL_BATCH_SIZE + 2 }, (_, i) => makeReelEntry(i + 1));
    render(<PastReel initialEntries={many} />);
    const wrapper = screen.getByRole("group", { name: "Past Beatoff videos" });
    layoutSlides(wrapper, 700);

    expect(screen.getAllByRole("group", { name: /^Track / })).toHaveLength(6);
    expect(screen.queryByRole("group", { name: "See the full archive" })).toBeNull();

    const nextBtn = screen.getByRole("button", { name: "Next video" });
    for (let i = 0; i < 4; i++) fireEvent.click(nextBtn);
    expect(screen.getAllByRole("group", { name: /^Track / })).toHaveLength(8);
    expect(screen.getByRole("group", { name: "See the full archive" })).toBeTruthy();
  });

  it("settles touch swipes reliably via scrollend and debounced scroll without restarting on a partial drag", () => {
    (window as { onscrollend?: unknown }).onscrollend = null;
    vi.useFakeTimers();
    const entries = [makeReelEntry(1), makeReelEntry(2), makeReelEntry(3)];
    const { container, unmount } = render(<PastReel initialEntries={entries} />);
    const wrapper = screen.getByRole("group", { name: "Past Beatoff videos" });
    layoutSlides(wrapper, 700);
    Object.defineProperty(wrapper, "scrollTop", { value: 0, configurable: true, writable: true });

    // Enter viewport (>= 0.6) -> mounts muted iframe for Track 1; partial viewport dip (0.4) keeps it playing.
    act(() => {
      mocks.ioCallback?.([{ intersectionRatio: 0.8, boundingClientRect: { top: 0 } } as IntersectionObserverEntry]);
    });
    expect(container.querySelector("iframe")?.getAttribute("src")).toContain("mute=1");
    act(() => {
      mocks.ioCallback?.([{ intersectionRatio: 0.4, boundingClientRect: { top: 0 } } as IntersectionObserverEntry]);
    });
    expect(container.querySelector("iframe")).toBeTruthy();

    // Unmute Track 1, then partially drag and snap back to slide 0 -> iframe src stays untouched (no restart).
    fireEvent.click(screen.getByRole("button", { name: "Unmute video" }));
    wrapper.scrollTop = 120;
    fireEvent.scroll(wrapper);
    wrapper.scrollTop = 0;
    fireEvent(wrapper, new Event("scrollend"));
    expect(container.querySelector("iframe")?.getAttribute("src")).toContain("mute=1");

    // Swiping to slide 1 switches immediately via scrollend (stopping slide 0 and mounting slide 1).
    wrapper.scrollTop = 700;
    fireEvent(wrapper, new Event("scrollend"));
    expect(screen.getByRole("status").textContent).toBe("Track 2 by Team 2, Beatoff #3");
    expect(container.querySelector("iframe")?.getAttribute("title")).toBe("Track 2");

    // Even when `onscrollend` exists on window, a touch scroll without scrollend still settles via debounce.
    wrapper.scrollTop = 1400;
    fireEvent.scroll(wrapper);
    act(() => {
      vi.advanceTimersByTime(150);
    });
    expect(screen.getByRole("status").textContent).toBe("Track 3 by Team 3, Beatoff #3");

    // Leaving viewport (< 0.25) unmounts the iframe cleanly.
    act(() => {
      mocks.ioCallback?.([{ intersectionRatio: 0.1, boundingClientRect: { top: 600 } } as IntersectionObserverEntry]);
    });
    expect(container.querySelector("iframe")).toBeNull();
    unmount();
    expect(mocks.destroy).toHaveBeenCalledTimes(1);

    // Fallback when scrollend is unsupported.
    delete (window as { onscrollend?: unknown }).onscrollend;
    const fallback = render(<PastReel initialEntries={entries} />);
    const w2 = screen.getByRole("group", { name: "Past Beatoff videos" });
    layoutSlides(w2, 700);
    Object.defineProperty(w2, "scrollTop", { value: 1400, configurable: true, writable: true });
    fireEvent.scroll(w2);
    fireEvent.scroll(w2);
    act(() => {
      vi.advanceTimersByTime(150);
    });
    expect(screen.getByRole("status").textContent).toBe("Track 3 by Team 3, Beatoff #3");
    fallback.unmount();
  });

  it("snaps cleanly on fine-pointer native scroll chained from a cross-origin YouTube iframe", () => {
    vi.useFakeTimers();
    stubMedia({ finePointer: true });
    render(<PastReel initialEntries={[makeReelEntry(1), makeReelEntry(2), makeReelEntry(3)]} />);
    const wrapper = screen.getByRole("group", { name: "Past Beatoff videos" });
    layoutSlides(wrapper, 700);
    Object.defineProperty(wrapper, "scrollTop", { value: 0, configurable: true, writable: true });

    // Tiny native drift below threshold is ignored.
    wrapper.scrollTop = 6;
    fireEvent.scroll(wrapper);
    expect(mocks.scrollTo).not.toHaveBeenCalled();

    // Downward native scroll from iframe snaps forward to slide 1 and locks cooldown.
    wrapper.scrollTop = 24;
    fireEvent.scroll(wrapper);
    expect(mocks.scrollTo).toHaveBeenCalledTimes(1);
    expect(mocks.scrollTo).toHaveBeenLastCalledWith(700, expect.objectContaining({ lock: true }));

    // Additional native scroll events during cooldown are ignored.
    wrapper.scrollTop = 180;
    fireEvent.scroll(wrapper);
    expect(mocks.scrollTo).toHaveBeenCalledTimes(1);

    // After cooldown, upward native scroll from slide 1 snaps back to slide 0.
    vi.advanceTimersByTime(700);
    wrapper.scrollTop = 680;
    fireEvent.scroll(wrapper);
    expect(mocks.scrollTo).toHaveBeenCalledTimes(2);
    expect(mocks.scrollTo).toHaveBeenLastCalledWith(0, expect.objectContaining({ lock: true }));
  });

  it("disables shuffle when there is only one entry", () => {
    render(<PastReel initialEntries={[makeReelEntry(1)]} />);
    expect((screen.getByRole("button", { name: "Shuffle feed" }) as HTMLButtonElement).disabled).toBe(true);
  });
});

describe("PhasePreviewBar", () => {
  it("highlights the live phase or the active preview phase", () => {
    const { rerender } = render(<PhasePreviewBar active={null} livePhase="voting" />);
    expect(screen.getByRole("link", { name: "Live (Voting open)" }).getAttribute("aria-current")).toBe("page");
    expect(screen.getByRole("link", { name: "results" }).getAttribute("href")).toBe("/?phase=results");

    rerender(<PhasePreviewBar active="results" livePhase="voting" />);
    expect(screen.getByRole("link", { name: "results" }).getAttribute("aria-current")).toBe("page");
    expect(screen.getByRole("link", { name: "Live (Voting open)" }).getAttribute("aria-current")).toBeNull();
  });
});
