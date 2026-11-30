// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { EditionPosterItem } from "@/lib/data";
import { PosterGallery } from "./PosterGallery";

afterEach(cleanup);

function makePoster(over: Partial<EditionPosterItem> = {}): EditionPosterItem {
  return {
    id: "ed-4",
    slug: "beatoff-4",
    number: 4,
    theme: "Midnight",
    posterUrl: "/posters/beatoff-4.jpg",
    posterTitle: "After Hours",
    posterArtist: "@kienleese",
    posterArtistUrl: "https://instagram.com/kienleese",
    ...over,
  };
}

describe("PosterGallery", () => {
  it("renders cards with edition, title, artist credit, download link, and cycles posters in the fullscreen carousel", () => {
    const posters = [
      makePoster(),
      makePoster({
        id: "ed-3",
        slug: "beatoff-3",
        number: 3,
        theme: "Last Train",
        posterUrl: "/posters/beatoff-3.png",
        posterTitle: null,
        posterArtist: "Kien",
        posterArtistUrl: null,
      }),
    ];

    render(<PosterGallery posters={posters} />);
    const dialog = document.querySelector("dialog")!;
    const showModal = vi.fn(() => dialog.setAttribute("open", ""));
    const close = vi.fn(() => dialog.removeAttribute("open"));
    dialog.showModal = showModal;
    dialog.close = close;

    // Card metadata and download attributes.
    expect(screen.getAllByRole("link", { name: "@kienleese" })[0].getAttribute("href")).toBe(
      "https://instagram.com/kienleese",
    );
    expect(screen.getByText("Kien")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Download Beatoff #4 poster" }).getAttribute("download")).toBe(
      "beatoff-4-poster.jpg",
    );
    expect(screen.getByRole("link", { name: "Download Beatoff #3 poster" }).getAttribute("download")).toBe(
      "beatoff-3-poster.png",
    );

    // Opening poster 2 opens the carousel at slide 2 / 2.
    fireEvent.click(screen.getByRole("button", { name: "View Beatoff #3 poster full screen" }));
    expect(showModal).toHaveBeenCalledTimes(1);
    expect(screen.getByText("2 / 2")).toBeTruthy();

    // Next / Previous buttons and ArrowRight / ArrowLeft keys wrap cleanly.
    fireEvent.click(screen.getByRole("button", { name: "Next poster" }));
    expect(screen.getByText("1 / 2")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Previous poster" }));
    expect(screen.getByText("2 / 2")).toBeTruthy();

    fireEvent.keyDown(dialog, { key: "ArrowRight" });
    expect(screen.getByText("1 / 2")).toBeTruthy();
    fireEvent.keyDown(dialog, { key: "ArrowLeft" });
    expect(screen.getByText("2 / 2")).toBeTruthy();
    fireEvent.keyDown(dialog, { key: "Enter" });
    expect(screen.getByText("2 / 2")).toBeTruthy();

    // Clicking inner dialog content keeps it open; backdrop or Close button closes it.
    fireEvent.click(screen.getByText("2 / 2"));
    expect(close).not.toHaveBeenCalled();
    fireEvent.click(dialog);
    expect(close).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "View Beatoff #4 poster full screen" }));
    fireEvent.click(screen.getByRole("button", { name: "Close poster gallery" }));
    expect(close).toHaveBeenCalledTimes(2);
  });

  it("omits carousel arrows and caption bar when there is a single poster without title or artist", () => {
    render(<PosterGallery posters={[makePoster({ posterTitle: null, posterArtist: null, posterArtistUrl: null })]} />);
    const dialog = document.querySelector("dialog")!;
    dialog.showModal = vi.fn();
    expect(screen.queryByRole("button", { name: "Next poster" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Previous poster" })).toBeNull();
    fireEvent.keyDown(dialog, { key: "ArrowRight" });
  });
});
