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

  return (
    <div className="video-frame">
      <img src={thumbnailUrl(id)} alt="" loading="lazy" />
      {embeddable ? (
        <button type="button" className="video-play" onClick={() => setPlaying(true)} aria-label={`Play ${title}`}>
          <span>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 3.5v17l14-8.5z" fill="currentColor" />
            </svg>
          </span>
        </button>
      ) : (
        <a className="video-link" href={watchUrl(id)} target="_blank" rel="noreferrer">
          Watch on YouTube
        </a>
      )}
    </div>
  );
}
