"use client";

import { Cancel01Icon, Download01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useRef } from "react";
import { posterDownloadName } from "@/lib/poster";

/**
 * Right-side atmospheric poster backdrop for an edition header (fading smoothly from the page
 * background on the left so the text stays on pure black), paired with a native fullscreen
 * lightbox dialog with artist credit and download link.
 */
export function EditionPoster({
  src,
  editionNumber,
  theme,
  title,
  artist,
  artistUrl,
}: {
  src: string;
  editionNumber: number;
  theme: string;
  title?: string | null;
  artist?: string | null;
  artistUrl?: string | null;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const alt = `Beatoff #${editionNumber}: ${theme} poster`;
  const filename = posterDownloadName(editionNumber, src);

  return (
    <>
      <div className="relative h-56 w-full overflow-hidden lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[58%]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} className="size-full object-cover object-[28%_22%] opacity-80" />
        {/* Fades smoothly from the background color into transparent so artwork never competes with the heading. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-background via-background/35 via-30% to-transparent lg:bg-gradient-to-r lg:from-background lg:via-background/45 lg:via-30% lg:to-transparent"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-background/75 to-transparent"
        />

        <div className="absolute right-4 bottom-3 z-20 flex flex-wrap items-center justify-end gap-2 md:right-8">
          {artist && (
            <span className="border border-foreground/40 bg-background/85 px-2.5 py-1 font-mono text-[0.65rem] tracking-wider text-muted-foreground backdrop-blur-xs">
              Art by{" "}
              {artistUrl ? (
                <a
                  href={artistUrl}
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
          )}
          <button
            type="button"
            onClick={() => dialogRef.current!.showModal()}
            aria-label={`View full poster for Beatoff #${editionNumber}`}
            className="cursor-pointer border border-foreground bg-background/90 px-2.5 py-1 font-mono text-[0.65rem] tracking-[0.2em] text-foreground uppercase backdrop-blur-xs transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Full poster ↗
          </button>
        </div>
      </div>

      <dialog
        ref={dialogRef}
        aria-label={alt}
        onClick={(event) => {
          if (event.target === dialogRef.current) dialogRef.current!.close();
        }}
        className="m-auto max-h-[94svh] w-[94vw] max-w-6xl overflow-visible border border-foreground bg-background p-0 text-foreground backdrop:bg-background/90 backdrop:backdrop-blur-xs"
      >
        <div className="flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-foreground px-4 py-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="bg-primary px-2.5 py-0.5 font-display text-xs text-primary-foreground uppercase">
                Beatoff #{editionNumber}
              </span>
              <span className="font-mono text-xs tracking-[0.2em] uppercase">{theme}</span>
            </div>
            <div className="flex items-center gap-2">
              <a
                href={src}
                download={filename}
                className="inline-flex items-center gap-1.5 border border-foreground px-3 py-1 font-mono text-xs tracking-widest text-foreground uppercase no-underline transition-colors hover:bg-primary hover:text-primary-foreground"
              >
                <HugeiconsIcon icon={Download01Icon} size={14} strokeWidth={2} aria-hidden="true" />
                Download
              </a>
              <button
                type="button"
                onClick={() => dialogRef.current!.close()}
                aria-label="Close poster"
                className="inline-flex size-8 cursor-pointer items-center justify-center border border-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
              >
                <HugeiconsIcon icon={Cancel01Icon} size={16} strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-center p-3 md:p-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={alt} className="max-h-[75svh] w-auto max-w-full object-contain" />
          </div>

          {(title || artist) && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-foreground px-4 py-3">
              {title && <p className="font-display text-base uppercase">{title}</p>}
              {artist && (
                <span className="font-mono text-xs text-muted-foreground">
                  Art by{" "}
                  {artistUrl ? (
                    <a
                      href={artistUrl}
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
              )}
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}
