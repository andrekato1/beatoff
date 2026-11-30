// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EditionPoster } from "./EditionPoster";

afterEach(cleanup);

describe("EditionPoster", () => {
  it("renders the atmospheric banner, artist link, download link, and opens/closes the native dialog lightbox", () => {
    render(
      <EditionPoster
        src="/posters/beatoff-4.jpg"
        editionNumber={4}
        theme="Midnight"
        title="After Hours"
        artist="@kienleese"
        artistUrl="https://instagram.com/kienleese"
      />,
    );
    const openBtn = screen.getByRole("button", { name: "View full poster for Beatoff #4" });
    const dialog = document.querySelector("dialog")!;
    const showModal = vi.fn(() => dialog.setAttribute("open", ""));
    const close = vi.fn(() => dialog.removeAttribute("open"));
    dialog.showModal = showModal;
    dialog.close = close;

    expect(screen.getAllByRole("link", { name: "@kienleese" })[0].getAttribute("href")).toBe(
      "https://instagram.com/kienleese",
    );

    fireEvent.click(openBtn);
    expect(showModal).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("link", { name: "Download" }).getAttribute("download")).toBe("beatoff-4-poster.jpg");

    // Clicking inside dialog content keeps it open; backdrop or Close closes it.
    fireEvent.click(screen.getByText("After Hours"));
    expect(close).not.toHaveBeenCalled();

    fireEvent.click(dialog);
    expect(close).toHaveBeenCalledTimes(1);

    fireEvent.click(openBtn);
    fireEvent.click(screen.getByRole("button", { name: "Close poster" }));
    expect(close).toHaveBeenCalledTimes(2);
  });

  it("handles plain-text artist credits without a link and poster-only captions", () => {
    const { rerender } = render(
      <EditionPoster src="/posters/beatoff-4.jpg" editionNumber={4} theme="Midnight" artist="Kien" />,
    );
    expect(screen.getAllByText("Kien").length).toBeGreaterThan(0);

    rerender(<EditionPoster src="/posters/beatoff-4.jpg" editionNumber={4} theme="Midnight" />);
    expect(screen.queryByText(/Art by/)).toBeNull();
  });
});
