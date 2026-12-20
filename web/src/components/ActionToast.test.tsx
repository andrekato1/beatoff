// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ActionToast } from "./ActionToast";

describe("ActionToast", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    window.history.replaceState(null, "", "/organize/editions/e1?ok=Saved.&undo=a1#results");
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    delete (document as Document & { ariaNotify?: unknown }).ariaNotify;
    vi.restoreAllMocks();
  });

  it("stays empty when there is no message", () => {
    render(<ActionToast />);
    expect(screen.getByRole("region", { name: "Notifications" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Dismiss notification" })).toBeNull();
  });

  it("shows a countdown, pauses on hover and focus, and auto-dismisses when time runs out", () => {
    const undoAction = vi.fn(async () => {});
    render(<ActionToast message="Results saved." toastKey="a1" undoAction={undoAction} durationMs={3000} />);

    // Transient query params are stripped while preserving the hash.
    expect(window.location.pathname + window.location.search + window.location.hash).toBe(
      "/organize/editions/e1#results",
    );
    // Fallback live region announces the message with actions hint.
    expect(document.querySelector('[aria-live="polite"]')!.textContent).toBe("Results saved. Actions available.");
    expect(screen.getByText("Results saved.")).toBeTruthy();
    expect(screen.getByText("3s")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Undo", hidden: true })).toBeTruthy();

    const toast = document.querySelector<HTMLElement>(".action-toast")!;

    // Hover pauses the countdown.
    fireEvent.mouseEnter(toast);
    act(() => vi.advanceTimersByTime(5000));
    expect(screen.getByText("3s")).toBeTruthy();
    fireEvent.mouseLeave(toast);

    // Focus pauses the countdown and blur inside the toast keeps it paused.
    const undoBtn = screen.getByRole("button", { name: "Undo", hidden: true });
    const closeBtn = screen.getByRole("button", { name: "Dismiss notification", hidden: true });
    fireEvent.focus(undoBtn);
    fireEvent.blur(undoBtn, { relatedTarget: closeBtn });
    fireEvent.focus(closeBtn, { relatedTarget: undoBtn });
    act(() => vi.advanceTimersByTime(5000));
    expect(screen.getByText("3s")).toBeTruthy();

    // Blur leaving the toast resumes the countdown until dismissal.
    fireEvent.blur(closeBtn, { relatedTarget: null });
    act(() => vi.advanceTimersByTime(1100));
    expect(screen.getByText("2s")).toBeTruthy();
    act(() => vi.advanceTimersByTime(2000));
    expect(screen.queryByText("Results saved.")).toBeNull();
  });

  it("uses ariaNotify and showPopover when available, restores focus on dismiss, and closes on undo submit", () => {
    const ariaNotify = vi.fn();
    (document as Document & { ariaNotify?: (s: string) => void }).ariaNotify = ariaNotify;
    const showPopover = vi.fn();
    HTMLElement.prototype.showPopover = showPopover;

    window.history.replaceState(null, "", "/organize/editions/e1");
    const { rerender } = render(
      <div>
        <button type="button">Trigger</button>
        <ActionToast message="Change undone." />
      </div>,
    );
    expect(ariaNotify).toHaveBeenCalledWith("Change undone.");
    expect(showPopover).toHaveBeenCalledTimes(1);

    const trigger = screen.getByRole("button", { name: "Trigger" });
    const closeBtn = screen.getByRole("button", { name: "Dismiss notification", hidden: true });
    fireEvent.focus(closeBtn, { relatedTarget: trigger });
    fireEvent.click(closeBtn);
    expect(document.activeElement).toBe(trigger);
    expect(screen.queryByText("Change undone.")).toBeNull();

    // Submitting Undo dismisses immediately without stealing focus back.
    const undoAction = vi.fn(async () => {});
    rerender(
      <div>
        <button type="button">Trigger</button>
        <ActionToast message="Edition saved." toastKey="a2" undoAction={undoAction} />
      </div>,
    );
    const undoForm = screen.getByRole("button", { name: "Undo", hidden: true }).closest("form")!;
    fireEvent.submit(undoForm);
    expect(screen.queryByText("Edition saved.")).toBeNull();

    // Clean up stubbed prototype method.
    delete (HTMLElement.prototype as { showPopover?: unknown }).showPopover;
  });
});
