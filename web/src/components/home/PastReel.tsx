"use client";

import {
  ArrowDown01Icon,
  ArrowUp01Icon,
  ShuffleIcon,
  VolumeHighIcon,
  VolumeMute02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Lenis from "lenis";
import { useLenis } from "lenis/react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AvatarStack } from "@/components/Avatar";
import { CommunityBadge } from "@/components/CommunityBadge";
import type { ReelEntry } from "@/lib/data";
import { shuffleItems } from "@/lib/home-preview";
import { cn } from "@/lib/utils";
import { embedUrl, thumbnailUrl, watchUrl } from "@/lib/youtube";

export const REEL_BATCH_SIZE = 6;
const REEL_HEIGHT = "h-[calc(100svh-3.5rem)] lg:h-svh";
const YOUTUBE_ORIGIN = "https://www.youtube-nocookie.com";
const WHEEL_COOLDOWN_MS = 550;
const OUTER_SNAP_COOLDOWN_MS = 650;
const NATIVE_SNAP_THRESHOLD_PX = 12;
const SNAPPED_TOLERANCE_PX = 8;
const SLIDE_DURATION_S = 0.55;
const EASE_OUT_CUBIC = (t: number) => 1 - (1 - t) ** 3;

function getFeedHeaderOffset(): number {
  return window.innerWidth < 1024 ? 56 : 0;
}

/** Whether the feed sits flush against the viewport top (within a small rounding tolerance). */
export function isFeedSnapped(topOffset: number): boolean {
  return Math.abs(topOffset) <= SNAPPED_TOLERANCE_PX;
}

/**
 * Whether the outer page should snap flush onto the archive feed:
 * - scrolling down into it from above (at least 70% visible, not yet flush), or
 * - scrolling up into it from below (e.g. from the website footer, at least 70% visible).
 */
export function shouldSnapFeedIntoView(topOffset: number, height: number, direction: number): boolean {
  if (height <= 0 || direction === 0) return false;
  const maxOffset = height * 0.3;
  if (direction > 0) return topOffset > 4 && topOffset <= maxOffset;
  return topOffset < -4 && topOffset >= -maxOffset;
}

/** Finds the index of the slide whose vertical center is nearest to the scroll viewport center. */
export function findNearestSlide(wrapper: HTMLElement, content: HTMLElement): number {
  const slides = [...content.children] as HTMLElement[];
  if (slides.length === 0) return 0;
  const center = wrapper.scrollTop + wrapper.clientHeight / 2;
  let best = 0;
  let bestDist = Infinity;
  for (let i = 0; i < slides.length; i++) {
    const slideCenter = slides[i].offsetTop + slides[i].offsetHeight / 2;
    const dist = Math.abs(slideCenter - center);
    if (dist < bestDist) {
      bestDist = dist;
      best = i;
    }
  }
  return best;
}

/** Extracts the muted state from a YouTube IFrame API `infoDelivery`/`initialDelivery` message, or null. */
export function parseYouTubeMuteMessage(data: unknown): boolean | null {
  let msg: unknown = data;
  if (typeof data === "string") {
    try {
      msg = JSON.parse(data);
    } catch {
      return null;
    }
  }
  if (!msg || typeof msg !== "object") return null;
  const { event, info } = msg as { event?: string; info?: { muted?: unknown; volume?: unknown } };
  if ((event !== "infoDelivery" && event !== "initialDelivery") || !info || typeof info !== "object") return null;
  if (typeof info.muted === "boolean") {
    return info.muted || info.volume === 0;
  }
  if (typeof info.volume === "number") {
    return info.volume === 0;
  }
  return null;
}

/**
 * Full-viewport vertical TikTok/Reels-style feed of randomized past Beatoff entries.
 * Snaps the outer page flush onto the feed when scrolling down into it, steps cleanly one slide
 * per wheel gesture via Lenis so it never lands between videos or spills onto the footer, loads
 * batches of 6 entries ending with a full-archive CTA slide, renders cinematic ambient lighting,
 * autoplays muted when focused, and syncs its Hugeicons mute/unmute toggle live with YouTube's
 * own volume controls.
 */
export function PastReel({ initialEntries }: { initialEntries: ReelEntry[] }) {
  const [items, setItems] = useState(initialEntries);
  const [visibleCount, setVisibleCount] = useState(() => Math.min(REEL_BATCH_SIZE, initialEntries.length));
  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(false);
  const [snapped, setSnapped] = useState(false);
  const [muted, setMuted] = useState(true);
  const [mountMuted, setMountMuted] = useState(true);
  const [announcement, setAnnouncement] = useState("");

  const sectionRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const prevBtnRef = useRef<HTMLButtonElement>(null);
  const nextBtnRef = useRef<HTMLButtonElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const activeRef = useRef(0);
  const settledRef = useRef(0);
  const itemsRef = useRef(items);
  const mutedRef = useRef(muted);
  const wheelLockUntilRef = useRef(0);
  const outerSnapUntilRef = useRef(0);

  const visibleItems = items.slice(0, visibleCount);
  const hasMore = visibleCount < items.length;
  const totalSlides = visibleItems.length + (hasMore ? 0 : 1);
  const totalSlidesRef = useRef(totalSlides);

  useEffect(() => {
    itemsRef.current = items;
    totalSlidesRef.current = totalSlides;
  }, [items, totalSlides]);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  const maybeLoadMore = useCallback((idx: number) => {
    setVisibleCount((current) => {
      const total = itemsRef.current.length;
      if (current < total && idx >= current - 2) {
        return Math.min(current + REEL_BATCH_SIZE, total);
      }
      return current;
    });
  }, []);

  const announceSlide = useCallback((idx: number) => {
    const list = itemsRef.current;
    if (idx < list.length) {
      const item = list[idx];
      setAnnouncement(`${item.title} by ${item.teamName}, Beatoff #${item.editionNumber}`);
    } else {
      setAnnouncement("End of feed. See the full archive.");
    }
  }, []);

  const goTo = useCallback(
    (index: number) => {
      const content = contentRef.current!;
      const maxIndex = totalSlidesRef.current - 1;
      const target = Math.max(0, Math.min(index, maxIndex));
      activeRef.current = target;
      settledRef.current = target;
      setActive(target);
      setMountMuted(mutedRef.current);
      maybeLoadMore(target);

      // Keep keyboard focus from landing on a button that just became disabled at either end.
      if (target === 0 && document.activeElement === prevBtnRef.current) {
        nextBtnRef.current!.focus();
      } else if (target === maxIndex && document.activeElement === nextBtnRef.current) {
        prevBtnRef.current!.focus();
      }

      const slide = content.children[target] as HTMLElement;
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const wrapper = wrapperRef.current!;
      wheelLockUntilRef.current = Date.now() + WHEEL_COOLDOWN_MS;
      wrapper.style.scrollSnapType = "none";
      lenisRef.current!.scrollTo(slide.offsetTop, {
        immediate: reduced,
        duration: SLIDE_DURATION_S,
        easing: EASE_OUT_CUBIC,
        lock: true,
        force: true,
        onComplete: () => {
          wrapper.style.scrollSnapType = "";
        },
      });
      announceSlide(target);
    },
    [announceSlide, maybeLoadMore],
  );

  const shuffle = useCallback(() => {
    const next = shuffleItems(itemsRef.current);
    setItems(next);
    setVisibleCount(Math.min(REEL_BATCH_SIZE, next.length));
    activeRef.current = 0;
    settledRef.current = 0;
    setActive(0);
    setMountMuted(mutedRef.current);
    lenisRef.current!.scrollTo(0, { immediate: true, force: true });
    setAnnouncement("Feed shuffled.");
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      const win = iframeRef.current?.contentWindow;
      if (win) {
        win.postMessage(JSON.stringify({ event: "command", func: next ? "mute" : "unMute", args: [] }), YOUTUBE_ORIGIN);
        if (!next) {
          win.postMessage(JSON.stringify({ event: "command", func: "setVolume", args: [100] }), YOUTUBE_ORIGIN);
        }
      }
      return next;
    });
  }, []);

  const handleIframeLoad = useCallback(() => {
    iframeRef.current?.contentWindow?.postMessage(
      JSON.stringify({ event: "listening", id: 1, channel: "widget" }),
      YOUTUBE_ORIGIN,
    );
  }, []);

  // React to volume/mute changes made directly inside YouTube's own player controls.
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== YOUTUBE_ORIGIN) return;
      const nextMuted = parseYouTubeMuteMessage(event.data);
      if (nextMuted !== null) setMuted(nextMuted);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  // Track focus with hysteresis (>= 60% enters, < 25% exits) so slight mobile drags never restart the active video.
  useEffect(() => {
    const el = sectionRef.current!;
    const io = new IntersectionObserver(
      ([entry]) => {
        setInView((prev) => (entry.intersectionRatio >= 0.6 ? true : entry.intersectionRatio < 0.25 ? false : prev));
        setSnapped(isFeedSnapped(entry.boundingClientRect.top - getFeedHeaderOffset()));
      },
      { threshold: [0, 0.25, 0.6, 1] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Snap the outer page flush onto the feed whether approaching from above or climbing back up from the footer.
  useLenis((lenis) => {
    const el = sectionRef.current!;
    const headerOffset = getFeedHeaderOffset();
    const topOffset = el.getBoundingClientRect().top - headerOffset;
    setSnapped(isFeedSnapped(topOffset));
    if (lenis.isScrolling === false) return;
    const now = Date.now();
    if (now < outerSnapUntilRef.current) return;
    if (!shouldSnapFeedIntoView(topOffset, el.clientHeight, lenis.direction)) return;
    outerSnapUntilRef.current = now + OUTER_SNAP_COOLDOWN_MS;
    wheelLockUntilRef.current = now + OUTER_SNAP_COOLDOWN_MS;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    lenis.scrollTo(el, {
      offset: 0 - headerOffset,
      immediate: reduced,
      duration: SLIDE_DURATION_S,
      easing: EASE_OUT_CUBIC,
      lock: true,
    });
  }, []);

  // Keep nested Lenis dimensions updated when new batches append or the feed shuffles.
  useEffect(() => {
    lenisRef.current?.resize();
  }, [visibleCount, items]);

  // Discrete wheel stepping via Lenis (guarantees exact slide landings) + native touch settle fallback.
  useEffect(() => {
    const wrapper = wrapperRef.current!;
    const content = contentRef.current!;

    const lenis = new Lenis({
      wrapper,
      content,
      eventsTarget: wrapper,
      autoRaf: true,
      smoothWheel: false,
      syncTouch: false,
      overscroll: false,
      respectReducedMotion: true,
      // Keep nested Lenis programmatic-only so it never sets `event.lenisStopPropagation`
      // and blocks root Lenis from scrolling & snapping the outer page when the pointer sits over the feed.
      virtualScroll: () => false,
    });
    lenisRef.current = lenis;

    const ro = new ResizeObserver(() => {
      lenis.resize();
      const slide = content.children[activeRef.current] as HTMLElement;
      lenis.scrollTo(slide.offsetTop, { immediate: true, force: true });
    });
    ro.observe(wrapper);
    ro.observe(content);

    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaY) < 4) return;
      // Only capture inner feed scrolling once the feed is snapped flush in the viewport.
      const topOffset = sectionRef.current!.getBoundingClientRect().top - getFeedHeaderOffset();
      if (!isFeedSnapped(topOffset)) return;
      const dir = event.deltaY > 0 ? 1 : -1;
      // Scrolling up from the very first video lets the outer page scroll back up smoothly.
      if (dir < 0 && activeRef.current === 0) return;
      // All other wheel gestures stay locked inside the feed so slides never stall halfway or spill to the footer.
      event.preventDefault();
      event.stopPropagation();
      const now = Date.now();
      if (now < wheelLockUntilRef.current) return;
      if (dir > 0 && activeRef.current >= totalSlidesRef.current - 1) return;
      wheelLockUntilRef.current = now + WHEEL_COOLDOWN_MS;
      goTo(activeRef.current + dir);
    };

    let settleTimer: ReturnType<typeof setTimeout> | undefined;
    const onTouchSettle = () => {
      clearTimeout(settleTimer);
      const idx = findNearestSlide(wrapper, content);
      // Returning to the same slide after a partial drag must never reload or restart its iframe.
      if (idx === activeRef.current) return;
      activeRef.current = idx;
      settledRef.current = idx;
      setActive(idx);
      setMountMuted(mutedRef.current);
      maybeLoadMore(idx);
      announceSlide(idx);
    };

    const supportsScrollEnd = "onscrollend" in window;
    const onNativeScroll = () => {
      // When the pointer sits over a cross-origin YouTube iframe, wheel events bypass JS `onWheel`
      // and scroll the wrapper natively. Detect that nudge on fine-pointer desktops and snap cleanly.
      if (matchMedia("(pointer: fine)").matches) {
        if (Date.now() < wheelLockUntilRef.current) return;
        const currentSlide = content.children[activeRef.current] as HTMLElement;
        const delta = wrapper.scrollTop - currentSlide.offsetTop;
        if (Math.abs(delta) < NATIVE_SNAP_THRESHOLD_PX) return;
        goTo(activeRef.current + (delta > 0 ? 1 : -1));
        return;
      }
      // Always schedule a debounced settle on touch devices: some mobile browsers expose `onscrollend`
      // without firing it reliably after CSS scroll-snap deceleration.
      clearTimeout(settleTimer);
      settleTimer = setTimeout(onTouchSettle, 150);
    };

    wrapper.addEventListener("wheel", onWheel, { passive: false });
    wrapper.addEventListener("scroll", onNativeScroll, { passive: true });
    if (supportsScrollEnd) wrapper.addEventListener("scrollend", onTouchSettle);

    return () => {
      wrapper.removeEventListener("wheel", onWheel);
      wrapper.removeEventListener("scroll", onNativeScroll);
      if (supportsScrollEnd) wrapper.removeEventListener("scrollend", onTouchSettle);
      clearTimeout(settleTimer);
      ro.disconnect();
      lenis.destroy();
    };
  }, [announceSlide, goTo, maybeLoadMore]);

  const atStart = active === 0;
  const atEnd = active >= totalSlides - 1;

  return (
    <div
      ref={sectionRef}
      role="region"
      aria-roledescription="carousel"
      aria-label="Past entries video feed"
      className={cn(
        REEL_HEIGHT,
        "relative grid border-t border-foreground bg-background lg:grid-cols-[minmax(0,1fr)_auto]",
      )}
    >
      {/* Controls precede the track in DOM order for keyboard accessibility; sit on the right rail on desktop. */}
      <div className="pointer-events-none absolute right-3 bottom-20 z-20 flex flex-col items-center gap-2 lg:pointer-events-auto lg:static lg:order-2 lg:justify-between lg:border-l lg:border-foreground lg:bg-background lg:px-3 lg:py-6">
        <div className="pointer-events-auto flex flex-col items-center gap-2">
          <button
            ref={prevBtnRef}
            type="button"
            disabled={atStart}
            onClick={() => goTo(active - 1)}
            aria-label="Previous video"
            className="inline-flex size-11 cursor-pointer touch-manipulation items-center justify-center border border-foreground bg-background/85 backdrop-blur-xs transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-35"
          >
            <HugeiconsIcon icon={ArrowUp01Icon} size={20} strokeWidth={2} aria-hidden="true" />
          </button>
          <button
            ref={nextBtnRef}
            type="button"
            disabled={atEnd}
            onClick={() => goTo(active + 1)}
            aria-label="Next video"
            className="inline-flex size-11 cursor-pointer touch-manipulation items-center justify-center border border-foreground bg-background/85 backdrop-blur-xs transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-35"
          >
            <HugeiconsIcon icon={ArrowDown01Icon} size={20} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        <div className="pointer-events-auto flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? "Unmute video" : "Mute video"}
            className={cn(
              "inline-flex size-11 cursor-pointer touch-manipulation items-center justify-center border backdrop-blur-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
              muted
                ? "border-foreground bg-background/85 text-foreground hover:bg-pop hover:text-pop-foreground"
                : "border-pop bg-pop text-pop-foreground hover:bg-foreground hover:text-background",
            )}
          >
            <HugeiconsIcon
              icon={muted ? VolumeMute02Icon : VolumeHighIcon}
              size={20}
              strokeWidth={2}
              aria-hidden="true"
            />
          </button>
          <button
            type="button"
            disabled={items.length <= 1}
            onClick={shuffle}
            aria-label="Shuffle feed"
            className="inline-flex size-11 cursor-pointer touch-manipulation items-center justify-center border border-foreground bg-background/85 backdrop-blur-xs transition-colors hover:bg-pop hover:text-pop-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-35"
          >
            <HugeiconsIcon icon={ShuffleIcon} size={20} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Full-height nested Lenis wrapper: discrete wheel handler owns desktop stepping so scrolling never lands
          between slides or overshoots to the footer, while CSS scroll-snap handles touch swipes natively. */}
      <div className="relative min-w-0 overflow-hidden focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-primary lg:order-1">
        <div
          ref={wrapperRef}
          tabIndex={0}
          role="group"
          aria-label="Past Beatoff videos"
          className={cn(
            REEL_HEIGHT,
            "no-scrollbar snap-y snap-mandatory touch-manipulation",
            snapped
              ? atStart
                ? "overflow-y-auto"
                : "overflow-y-auto overscroll-y-contain"
              : "overflow-y-auto lg:overflow-y-hidden",
          )}
        >
          <div ref={contentRef} className="relative flex flex-col">
            {visibleItems.map((item, i) => {
              const isActive = active === i;
              const shouldAutoplay = isActive && inView && item.embeddable;
              return (
                <article
                  key={item.id}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${item.title} by ${item.teamName}`}
                  className={cn(
                    REEL_HEIGHT,
                    "relative flex shrink-0 snap-center snap-always flex-col justify-between gap-3 overflow-hidden border-b border-foreground/20 px-4 py-4 last:border-b-0 md:gap-4 md:px-8 md:py-6",
                  )}
                >
                  {/* YouTube-Shorts-style cinematic ambient glow derived from the video thumbnail. */}
                  <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
                    {item.embeddable ? (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={thumbnailUrl(item.youtubeId)}
                          alt=""
                          loading="lazy"
                          className="absolute -inset-16 size-[calc(100%+8rem)] scale-125 object-cover opacity-55 blur-[80px] saturate-200"
                        />
                        <div className="absolute inset-0 bg-background/55" />
                      </>
                    ) : (
                      <div className="absolute inset-0 bg-primary/10" />
                    )}
                  </div>

                  {/* Top metadata strip */}
                  <div className="relative z-10 flex flex-wrap items-center gap-2">
                    <Link
                      href={`/editions/${item.editionSlug}/results`}
                      className="bg-primary px-2.5 py-1 font-display text-xs text-primary-foreground uppercase no-underline transition-colors hover:bg-foreground hover:text-background"
                    >
                      Beatoff #{item.editionNumber} · {item.editionTheme}
                    </Link>
                    <CommunityBadge community={item.editionCommunity} />
                    {item.placement !== null && (
                      <span className="bg-pop px-2.5 py-1 font-mono text-xs font-semibold text-pop-foreground uppercase">
                        {item.placement === 1 ? "#1 Winner" : `#${item.placement}`}
                      </span>
                    )}
                  </div>

                  {/* Hero 16:9 video stage sized to maximize viewport usage */}
                  <div className="relative z-10 flex min-h-0 flex-1 items-center justify-center">
                    <div className="video-frame w-full max-w-[min(100%,calc((100svh-14.5rem)*16/9))] rounded-none! border border-foreground/50 bg-background shadow-2xl">
                      {shouldAutoplay ? (
                        <iframe
                          ref={iframeRef}
                          key={item.id}
                          onLoad={handleIframeLoad}
                          src={`${embedUrl(item.youtubeId)}?autoplay=1&mute=${mountMuted ? 1 : 0}&enablejsapi=1&playsinline=1&rel=0&origin=${encodeURIComponent(window.location.origin)}`}
                          title={item.title}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      ) : item.embeddable ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={thumbnailUrl(item.youtubeId)} alt="" loading="lazy" />
                      ) : (
                        <div className="flex size-full flex-col items-center justify-center gap-3 bg-background px-6 py-8 text-center">
                          <p className="m-0 font-display text-base tracking-wide text-foreground uppercase md:text-lg">
                            Video unavailable here
                          </p>
                          <p className="m-0 max-w-sm text-xs text-muted-foreground md:text-sm">
                            This video is private, unavailable, or can’t be embedded.
                          </p>
                          <a
                            className="btn btn-small mt-1"
                            href={watchUrl(item.youtubeId)}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Watch on YouTube
                          </a>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Bottom track details and links */}
                  <div className="relative z-10 flex flex-wrap items-end justify-between gap-3 border-t border-foreground/30 pt-3 pr-14 lg:pr-0">
                    <div className="flex min-w-0 flex-col gap-1.5">
                      <h3 className="truncate font-display text-xl leading-tight uppercase md:text-3xl">
                        {item.title}
                      </h3>
                      <div className="flex items-center gap-3">
                        <AvatarStack team={item.teamName} members={item.members} />
                        <span className="truncate font-mono text-xs text-foreground/85">{item.teamName}</span>
                      </div>
                    </div>
                    <Link
                      href={`/entries/${item.id}`}
                      data-transition-title={item.title}
                      data-transition-subtitle={item.teamName}
                      className="font-display text-xs uppercase underline decoration-primary decoration-2 underline-offset-4 transition-colors hover:text-pop"
                    >
                      Open entry →
                    </Link>
                  </div>
                </article>
              );
            })}

            {!hasMore && (
              <article
                role="group"
                aria-roledescription="slide"
                aria-label="See the full archive"
                className={cn(
                  REEL_HEIGHT,
                  "relative flex shrink-0 snap-center snap-always flex-col items-center justify-center gap-6 overflow-hidden px-6 text-center",
                )}
              >
                <div aria-hidden className="pointer-events-none absolute inset-0 bg-primary/15" />
                <span className="relative z-10 inline-block -rotate-3 bg-pop px-3 py-1 font-display text-sm text-pop-foreground uppercase">
                  End of the feed
                </span>
                <h3 className="relative z-10 max-w-2xl font-display text-4xl leading-[0.92] uppercase md:text-6xl">
                  You’ve reached the end of the archive feed
                </h3>
                <p className="relative z-10 max-w-md text-sm text-muted-foreground md:text-base">
                  Browse every past Beatoff edition, full podiums, score breakdowns, and voter comments.
                </p>
                <div className="relative z-10 flex flex-wrap items-center justify-center gap-3 pt-2">
                  <Link
                    href="/archive"
                    className="inline-flex h-12 items-center bg-primary px-7 font-display text-sm text-primary-foreground uppercase no-underline transition-colors hover:bg-foreground hover:text-background md:h-14 md:text-base"
                  >
                    See the full archive →
                  </Link>
                  <button
                    type="button"
                    onClick={shuffle}
                    className="inline-flex h-12 cursor-pointer items-center border border-foreground px-7 font-display text-sm text-foreground uppercase transition-colors hover:bg-foreground hover:text-background md:h-14 md:text-base"
                  >
                    Shuffle & replay
                  </button>
                </div>
              </article>
            )}
          </div>
        </div>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}
