"use client";

import { ArrowLeft01Icon, ArrowRight01Icon, Cancel01Icon, Download01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import type { EditionPosterItem } from "@/lib/data";
import { posterDownloadName } from "@/lib/poster";

/** Renders the optional artist credit, linked when a profile URL is provided. */
function ArtistCredit({ artist, url }: { artist: string | null; url: string | null }) {
  if (!artist) return null;
  return (
    <span className="font-mono text-xs text-muted-foreground">
      Art by{" "}
      {url ? (
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          className="text-foreground underline decoration-primary decoration-2 underline-offset-4 transition-colors hover:text-pop"
        >
          {artist}
        </a>
      ) : (
        <span className="text-foreground">{artist}</span>
      )}
    </span>
  );
}

/**
 * Masonry wall of edition posters for the archive page: pure artwork at rest, hover/focus reveals
 * the edition, optional title, artist credit, and download action; clicking opens a native
 * fullscreen carousel lightbox.
 */
export function PosterGallery({ posters }: { posters: EditionPosterItem[] }) {
  const [index, setIndex] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const count = posters.length;
  const active = posters[index];

  const openAt = useCallback((i: number) => {
    setIndex(i);
    dialogRef.current!.showModal();
  }, []);

  const step = useCallback(
    (delta: number) => {
      setIndex((current) => (current + delta + count) % count);
    },
    [count],
  );

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLDialogElement>) => {
      if (count <= 1) return;
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        step(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        step(1);
      }
    },
    [count, step],
  );

  return (
    <>
      <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
        {posters.map((poster, i) => {
          const alt = `Beatoff #${poster.number}: ${poster.theme} poster`;
          const filename = posterDownloadName(poster.number, poster.posterUrl);
          return (
            <figure
              key={poster.id}
              className="group relative m-0 mb-4 break-inside-avoid overflow-hidden border border-foreground/40 bg-background"
            >
              <button
                type="button"
                onClick={() => openAt(i)}
                aria-label={`View Beatoff #${poster.number} poster full screen`}
                className="block w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={poster.posterUrl}
                  alt={alt}
                  loading="lazy"
                  className="block h-auto w-full transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </button>

              <figcaption className="pointer-events-none absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-background/95 via-background/55 to-background/30 p-4 opacity-0 transition-opacity duration-250 group-focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="pointer-events-auto flex flex-wrap items-center gap-2">
                    <Link
                      href={`/editions/${poster.slug}`}
                      className="bg-primary px-2 py-0.5 font-display text-[0.65rem] text-primary-foreground uppercase no-underline transition-colors hover:bg-foreground hover:text-background"
                    >
                      Beatoff #{poster.number}
                    </Link>
                    <span className="bg-background/80 px-1.5 py-0.5 font-mono text-[0.65rem] tracking-wider text-foreground uppercase backdrop-blur-xs">
                      {poster.theme}
                    </span>
                  </div>
                  <span className="border border-foreground bg-background/85 px-2 py-0.5 font-mono text-[0.65rem] tracking-[0.2em] text-foreground uppercase backdrop-blur-xs">
                    Full screen ↗
                  </span>
                </div>

                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div className="pointer-events-auto flex min-w-0 flex-col gap-1">
                    {poster.posterTitle && (
                      <h3 className="font-display text-lg leading-tight text-foreground uppercase">
                        {poster.posterTitle}
                      </h3>
                    )}
                    <ArtistCredit artist={poster.posterArtist} url={poster.posterArtistUrl} />
                  </div>
                  <a
                    href={poster.posterUrl}
                    download={filename}
                    aria-label={`Download Beatoff #${poster.number} poster`}
                    className="pointer-events-auto inline-flex shrink-0 items-center gap-1.5 border border-foreground bg-background/90 px-2.5 py-1 font-mono text-[0.7rem] tracking-widest text-foreground uppercase no-underline backdrop-blur-xs transition-colors hover:bg-primary hover:text-primary-foreground"
                  >
                    <HugeiconsIcon icon={Download01Icon} size={14} strokeWidth={2} aria-hidden="true" />
                    Download
                  </a>
                </div>
              </figcaption>
            </figure>
          );
        })}
      </div>

      <dialog
        ref={dialogRef}
        aria-label={`Beatoff #${active.number}: ${active.theme} poster`}
        onKeyDown={handleKeyDown}
        onClick={(event) => {
          if (event.target === dialogRef.current) dialogRef.current!.close();
        }}
        className="m-auto max-h-[94svh] w-[94vw] max-w-6xl overflow-visible border border-foreground bg-background p-0 text-foreground backdrop:bg-background/90 backdrop:backdrop-blur-xs"
      >
        <div className="flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-foreground px-4 py-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="bg-primary px-2.5 py-0.5 font-display text-xs text-primary-foreground uppercase">
                Beatoff #{active.number}
              </span>
              <span className="font-mono text-xs tracking-[0.2em] uppercase">{active.theme}</span>
              {count > 1 && (
                <span className="font-mono text-xs text-muted-foreground">
                  {index + 1} / {count}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <a
                href={active.posterUrl}
                download={posterDownloadName(active.number, active.posterUrl)}
                className="inline-flex items-center gap-1.5 border border-foreground px-3 py-1 font-mono text-xs tracking-widest text-foreground uppercase no-underline transition-colors hover:bg-primary hover:text-primary-foreground"
              >
                <HugeiconsIcon icon={Download01Icon} size={14} strokeWidth={2} aria-hidden="true" />
                Download
              </a>
              <button
                type="button"
                onClick={() => dialogRef.current!.close()}
                aria-label="Close poster gallery"
                className="inline-flex size-8 cursor-pointer items-center justify-center border border-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
              >
                <HugeiconsIcon icon={Cancel01Icon} size={16} strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="relative flex items-center justify-center bg-background p-3 md:p-6">
            {count > 1 && (
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Previous poster"
                className="absolute left-3 z-10 inline-flex size-11 cursor-pointer items-center justify-center border border-foreground bg-background/85 backdrop-blur-xs transition-colors hover:bg-primary hover:text-primary-foreground"
              >
                <HugeiconsIcon icon={ArrowLeft01Icon} size={20} strokeWidth={2} aria-hidden="true" />
              </button>
            )}

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={active.posterUrl}
              alt={`Beatoff #${active.number}: ${active.theme} poster`}
              className="max-h-[72svh] w-auto max-w-full object-contain"
            />

            {count > 1 && (
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Next poster"
                className="absolute right-3 z-10 inline-flex size-11 cursor-pointer items-center justify-center border border-foreground bg-background/85 backdrop-blur-xs transition-colors hover:bg-primary hover:text-primary-foreground"
              >
                <HugeiconsIcon icon={ArrowRight01Icon} size={20} strokeWidth={2} aria-hidden="true" />
              </button>
            )}
          </div>

          {(active.posterTitle || active.posterArtist) && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-foreground px-4 py-3">
              {active.posterTitle && <p className="font-display text-base uppercase">{active.posterTitle}</p>}
              <ArtistCredit artist={active.posterArtist} url={active.posterArtistUrl} />
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}
