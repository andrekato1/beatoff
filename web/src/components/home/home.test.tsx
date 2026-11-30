// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { StrictMode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Providers } from "@/app/providers";
import { Button } from "@/components/ui/button";
import { Marquee } from "@/components/Marquee";
import { INTRO_KEY } from "@/lib/intro";
import { IntroGate, useIntroReady } from "./Intro";
import { Reveal, RevealLetters, ScriptWrite, SplitHeading } from "./Reveal";

/** Stubs prefers-reduced-motion, which jsdom doesn't implement. */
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

function ReadyProbe() {
  return <p data-testid="ready">{String(useIntroReady())}</p>;
}

const overlay = () => document.querySelector("[data-intro-overlay]");

/** jsdom has no layout observers; Lenis and motion's in-view detection need them to exist. */
class NoopObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

beforeEach(() => {
  sessionStorage.clear();
  stubReducedMotion(false);
  vi.stubGlobal("ResizeObserver", NoopObserver);
  vi.stubGlobal("IntersectionObserver", NoopObserver);
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("IntroGate", () => {
  it("plays the intro on the first visit of the session, then reveals the page", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    render(
      <IntroGate>
        <ReadyProbe />
      </IntroGate>,
    );
    expect(sessionStorage.getItem(INTRO_KEY)).toBe("1");
    expect(overlay()).not.toBeNull();
    expect(screen.getByText("BEATOFF".split("")[0], { selector: "span" })).toBeTruthy();
    expect(screen.getByTestId("ready").textContent).toBe("false");

    act(() => {
      vi.advanceTimersByTime(2200);
    });
    expect(screen.getByTestId("ready").textContent).toBe("true");
    vi.useRealTimers();
    await waitFor(() => expect(overlay()).toBeNull(), { timeout: 3000 });
  });

  it("skips ahead to the reveal on a key press or a click", async () => {
    const { unmount } = render(
      <IntroGate>
        <ReadyProbe />
      </IntroGate>,
    );
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.getByTestId("ready").textContent).toBe("true");
    unmount();

    sessionStorage.clear();
    render(
      <IntroGate>
        <ReadyProbe />
      </IntroGate>,
    );
    fireEvent.click(overlay()!);
    expect(screen.getByTestId("ready").textContent).toBe("true");
    // Clicking again once it's revealing changes nothing.
    fireEvent.click(overlay()!);
    expect(screen.getByTestId("ready").textContent).toBe("true");
  });

  it("still plays when React runs effects twice in development", () => {
    render(
      <StrictMode>
        <IntroGate>
          <ReadyProbe />
        </IntroGate>
      </StrictMode>,
    );
    expect(overlay()).not.toBeNull();
    expect(screen.getByTestId("ready").textContent).toBe("false");
  });

  it("stays out of the way once seen this session", () => {
    sessionStorage.setItem(INTRO_KEY, "1");
    render(
      <IntroGate>
        <ReadyProbe />
      </IntroGate>,
    );
    expect(overlay()).toBeNull();
    expect(screen.getByTestId("ready").textContent).toBe("true");
  });

  it("never plays for people who ask for less motion", () => {
    stubReducedMotion(true);
    render(
      <IntroGate>
        <ReadyProbe />
      </IntroGate>,
    );
    expect(overlay()).toBeNull();
  });

  it("pauses smooth scrolling while it plays", () => {
    render(
      <Providers>
        <IntroGate>
          <ReadyProbe />
        </IntroGate>
      </Providers>,
    );
    expect(overlay()).not.toBeNull();
    fireEvent.keyDown(window, { key: " " });
    expect(screen.getByTestId("ready").textContent).toBe("true");
  });

  it("counts as ready outside a gate", () => {
    render(<ReadyProbe />);
    expect(screen.getByTestId("ready").textContent).toBe("true");
  });
});

describe("Reveal and friends", () => {
  it("render their content, held back while the intro plays", () => {
    render(
      <IntroGate>
        <Reveal className="box">Hello</Reveal>
        <SplitHeading id="t" text="Night drive home" />
        <RevealLetters text="XY" />
        <ScriptWrite lines={["hi there", "go!"]} />
      </IntroGate>,
    );
    expect(screen.getByText("Hello").className).toBe("box");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Night drive home");
  });

  it("animate right away outside a gate", () => {
    render(
      <>
        <Reveal>Hi</Reveal>
        <Reveal immediate>Hero</Reveal>
        <SplitHeading text="Solo" />
        <RevealLetters text="OFF" accentFrom={1} accentClassName="pink" />
        <RevealLetters text="BEAT" />
        <ScriptWrite lines={["make some", "noise!"]} delay={0.5} />
      </>,
    );
    const off = screen.getAllByText("F");
    expect(off.map((l) => l.className)).toEqual(["inline-block pink", "inline-block pink"]);
    expect(screen.getByText("O").className).toBe("inline-block");
    expect(screen.getByText("!")).toBeTruthy();
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Solo");
  });
});

describe("Marquee", () => {
  it("repeats its items in two seamless halves, sideways either way", () => {
    const { container, rerender } = render(<Marquee items={["One", "Two"]} duration={12} />);
    expect(screen.getAllByText("One")).toHaveLength(6);
    expect(screen.getAllByText("✦")).toHaveLength(12);
    const track = () => container.firstElementChild!.firstElementChild as HTMLElement;
    expect(track().className).toContain("animate-marquee");
    expect(track().style.getPropertyValue("--marquee-duration")).toBe("12s");
    rerender(<Marquee items={["One"]} reverse />);
    expect(track().className).toContain("animate-marquee-reverse");
  });

  it("stacks down a column, with per-item styles and no separators", () => {
    const { container } = render(
      <Marquee vertical separator={false} items={["A"]} itemClassName={(i) => (i % 2 ? "odd" : "even")} />,
    );
    expect((container.firstElementChild as HTMLElement).className).toContain("[writing-mode:vertical-rl]");
    expect((container.firstElementChild!.firstElementChild as HTMLElement).className).toContain("animate-marquee-y");
    expect(screen.queryByText("✦")).toBeNull();
    expect(screen.getAllByText("A").map((a) => a.className.split(" ").pop())).toEqual([
      "even",
      "odd",
      "even",
      "even",
      "odd",
      "even",
    ]);
  });
});

describe("Button", () => {
  it("renders the shadcn button", () => {
    render(<Button variant="outline">Go</Button>);
    expect(screen.getByRole("button", { name: "Go" }).getAttribute("data-slot")).toBe("button");
  });
});
