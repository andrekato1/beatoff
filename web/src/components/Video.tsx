"use client";
/* eslint-disable @next/next/no-img-element -- YouTube thumbnails */

import { useState } from "react";
import { embedUrl, thumbnailUrl, watchUrl } from "@/lib/youtube";

/**
 * Shows the YouTube thumbnail and loads the real player only when clicked, so a
 * page of 20 entries doesn't load 20 players. Falls back to a plain link when the
 * uploader disabled embedding.
 */
export function Video({ id, title, embeddable = true }: { id: string; title: string; embeddable?: boolean }) {
  const [playing, setPlaying] = useState(false);

  if (playing && embeddable) {
    return (
      <div className="video-frame">
        <iframe
          src={`${embedUrl(id)}?autoplay=1`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }

  if (!embeddable) {
    return (
      <div className="video-frame flex flex-col items-center justify-center gap-3 bg-background px-6 py-8 text-center">
        <p className="m-0 font-display text-sm tracking-wide text-foreground uppercase">Video unavailable here</p>
        <p className="m-0 max-w-sm text-xs text-muted-foreground">
          This video is private, unavailable, or can’t be embedded.
        </p>
        <a className="btn btn-small mt-1" href={watchUrl(id)} target="_blank" rel="noreferrer">
          Watch on YouTube
        </a>
      </div>
    );
  }

  return (
    <div className="video-frame">
      <img src={thumbnailUrl(id)} alt="" loading="lazy" />
      <button type="button" className="video-play" onClick={() => setPlaying(true)} aria-label={`Play ${title}`}>
        <span>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 3.5v17l14-8.5z" fill="currentColor" />
          </svg>
        </span>
      </button>
    </div>
  );
}
