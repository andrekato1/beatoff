// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { UnsavedChangesGuard } from "./UnsavedChangesGuard";

describe("UnsavedChangesGuard", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/organize/editions/e1");
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  function renderFixture(resetKey = "v1") {
    return render(
      <div>
        <a href="/organize">Editions</a>
        <a href="#results">Jump</a>
        <a href="/organize" target="_blank">
          New tab
        </a>
        <a href="/file.csv" download>
          Download
        </a>
        <a href="https://example.com">External</a>
        <UnsavedChangesGuard resetKey={resetKey}>
          <form onSubmit={(e) => e.preventDefault()}>
            <input name="theme" defaultValue="Midnight" aria-label="Theme" />
            <input name="flag" type="checkbox" value="vocals" aria-label="Vocals" />
            <button type="submit">Save</button>
          </form>
        </UnsavedChangesGuard>
      </div>,
    );
  }

  it("does not warn when untouched, warns on beforeunload when dirty, and clears when reverted or submitted", () => {
    renderFixture();

    const fireBeforeUnload = () => {
      const ev = new Event("beforeunload", { cancelable: true }) as BeforeUnloadEvent;
      window.dispatchEvent(ev);
      return ev;
    };

    expect(fireBeforeUnload().defaultPrevented).toBe(false);

    // Edit text input -> dirty.
    const input = screen.getByLabelText("Theme") as HTMLInputElement;
    fireEvent.input(input, { target: { value: "Dawn" } });
    expect(fireBeforeUnload().defaultPrevented).toBe(true);

    // Revert back to original value -> clean again.
    fireEvent.input(input, { target: { value: "Midnight" } });
    expect(fireBeforeUnload().defaultPrevented).toBe(false);

    // Toggle checkbox -> dirty.
    const box = screen.getByLabelText("Vocals") as HTMLInputElement;
    fireEvent.click(box);
    expect(fireBeforeUnload().defaultPrevented).toBe(true);

    // Submitting clears dirty so the save request itself doesn't trigger a reload prompt.
    fireEvent.submit(input.closest("form")!);
    expect(fireBeforeUnload().defaultPrevented).toBe(false);
  });

  it("blocks or allows outgoing link clicks via confirm, ignoring hash/modified/new-tab/download links", () => {
    const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(false);
    const docClick = vi.fn();
    document.addEventListener("click", docClick, true);
    const { rerender } = renderFixture("v1");

    const input = screen.getByLabelText("Theme") as HTMLInputElement;
    fireEvent.input(input, { target: { value: "Changed" } });

    // Non-leaving clicks do not prompt.
    fireEvent.click(screen.getByRole("link", { name: "Jump" }));
    fireEvent.click(screen.getByRole("link", { name: "New tab" }));
    fireEvent.click(screen.getByRole("link", { name: "Download" }));
    fireEvent.click(screen.getByRole("link", { name: "Editions" }), { ctrlKey: true });
    fireEvent.click(screen.getByRole("link", { name: "Editions" }), { button: 1 });
    fireEvent.click(document.body);
    window.dispatchEvent(new MouseEvent("click", { button: 0 }));
    expect(confirmSpy).not.toHaveBeenCalled();

    // Clicking an outgoing link prompts and cancels navigation when declined (preventing document-level handlers).
    docClick.mockClear();
    const editionsLink = screen.getByRole("link", { name: "Editions" });
    const blocked = new MouseEvent("click", { bubbles: true, cancelable: true, button: 0 });
    editionsLink.dispatchEvent(blocked);
    expect(confirmSpy).toHaveBeenCalledTimes(1);
    expect(blocked.defaultPrevented).toBe(true);
    expect(docClick).not.toHaveBeenCalled();

    // Confirming allows navigation and clears dirty so beforeunload won't double-prompt.
    confirmSpy.mockReturnValue(true);
    const externalLink = screen.getByRole("link", { name: "External" });
    const allowed = new MouseEvent("click", { bubbles: true, cancelable: true, button: 0 });
    externalLink.dispatchEvent(allowed);
    expect(confirmSpy).toHaveBeenCalledTimes(2);
    expect(allowed.defaultPrevented).toBe(false);

    const afterConfirm = new Event("beforeunload", { cancelable: true });
    window.dispatchEvent(afterConfirm);
    expect(afterConfirm.defaultPrevented).toBe(false);

    // Re-dirtying and changing resetKey resets the clean baseline.
    fireEvent.input(input, { target: { value: "Again" } });
    rerender(
      <div>
        <UnsavedChangesGuard resetKey="v2">
          <form>
            <input name="theme" defaultValue="Again" aria-label="Theme" />
          </form>
        </UnsavedChangesGuard>
      </div>,
    );
    const afterReset = new Event("beforeunload", { cancelable: true });
    window.dispatchEvent(afterReset);
    expect(afterReset.defaultPrevented).toBe(false);

    document.removeEventListener("click", docClick, true);
  });
});
