"use client";

import { useLenis } from "lenis/react";
import { useAnimate } from "motion/react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const EASE = [0.76, 0, 0.24, 1] as const;
const HIDDEN_BELOW = "inset(100% 0% 0% 0%)";
const COVERING = "inset(0% 0% 0% 0%)";
const GONE_ABOVE = "inset(0% 0% 100% 0%)";

const FULLSCREEN_ROUTE = /^\/editions\/[^/]+\/vote\/session$/;

/** Whether a pathname takes over the full viewport (above the site header/sidebar). */
export function isFullscreenRoute(pathname: string): boolean {
  return FULLSCREEN_ROUTE.test(pathname);
}

/** Short display title shown on the transition curtain for a destination path. */
export function routeLabel(pathname: string): string {
  if (pathname === "/") return "Home";
  if (pathname === "/archive") return "Archive";
  if (pathname === "/credits") return "Credits";
  if (pathname === "/signin") return "Sign in";
  if (pathname === "/me") return "Profile";
  if (pathname === "/organize") return "Editions";
  if (pathname === "/organize/people") return "People";
  if (pathname === "/organize/team") return "Organizers";
  if (pathname === "/organize/export") return "Export";
  if (pathname === "/organize/audit") return "Audit log";
  if (/^\/organize\/editions\/[^/]+\/preview$/.test(pathname)) return "Results preview";
  if (pathname.startsWith("/organize/editions/")) return "Edition";
  if (pathname.startsWith("/organize")) return "Organize";
  if (pathname.startsWith("/people/")) return "Profile";
  if (pathname.startsWith("/entries/")) return "Entry";
  if (pathname.startsWith("/invite/")) return "Team invite";
  if (FULLSCREEN_ROUTE.test(pathname)) return "Voting session";
  const edition = /^\/editions\/([^/]+)(?:\/([^/]+))?/.exec(pathname);
  if (edition) {
    const [, slug, sub] = edition;
    if (sub === "vote") return "Vote";
    if (sub === "submit") return "Submit";
    if (sub === "results") return "Results";
    return slug.replace(/^beatoff-(\d+)$/i, "Beatoff #$1").replace(/-/g, " ");
  }
  return pathname.replace(/^\/+/, "").replace(/-/g, " ");
}

/** Whether a click on this link should play the page transition instead of a plain navigation. */
export function shouldTransition(event: MouseEvent, link: HTMLAnchorElement, current: URL) {
  if (event.defaultPrevented || event.button !== 0) return false;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
  if (link.target && link.target !== "_self") return false;
  if (link.hasAttribute("download") || link.dataset.noTransition !== undefined) return false;
  const next = new URL(link.href, current);
  // Other sites, sign-in routes (full page loads on purpose) and same-page links navigate as usual.
  if (next.origin !== current.origin || next.pathname.startsWith("/auth/")) return false;
  return next.pathname !== current.pathname;
}

/**
 * Page transition for the content area: a fuchsia panel rises from the bottom to cover the page
 * with the destination page's title (and optional author subtitle for entry links) centered in
 * display type, the route changes behind it, and the panel keeps rising to reveal the new page.
 * The menu column sits outside the panel, so it never moves.
 */
export function PageTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const lenis = useLenis();
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const [transition, setTransition] = useState({ title: "", subtitle: "", fullScreen: false });
  const pending = useRef(false);

  // Cover, then navigate.
  useEffect(() => {
    const onClick = async (event: MouseEvent) => {
      // People who ask for less motion get plain navigation.
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!(link instanceof HTMLAnchorElement) || pending.current) return;
      const current = new URL(window.location.href);
      if (!shouldTransition(event, link, current)) return;
      event.preventDefault();
      pending.current = true;
      const href = link.getAttribute("href")!;
      const nextPathname = new URL(link.href, current).pathname;
      const title = link.dataset.transitionTitle || routeLabel(nextPathname);
      const subtitle = link.dataset.transitionSubtitle || "";
      const fullScreen = isFullscreenRoute(current.pathname) || isFullscreenRoute(nextPathname);
      setTransition({ title, subtitle, fullScreen });
      await animate(scope.current, { clipPath: [HIDDEN_BELOW, COVERING] }, { duration: 0.55, ease: EASE });
      router.push(href, { scroll: false });
    };
    // Capture phase: runs before next/link's own handler, which then sees the click as handled.
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [animate, scope, router]);

  // Once the new route is in, jump to its top while covered and reveal it.
  useEffect(() => {
    if (!pending.current) return;
    pending.current = false;
    lenis?.scrollTo(0, { immediate: true, force: true });
    window.scrollTo(0, 0);
    void animate(scope.current, { clipPath: [COVERING, GONE_ABOVE] }, { duration: 0.65, delay: 0.15, ease: EASE });
  }, [pathname, lenis, animate, scope]);

  const coverFullViewport = transition.fullScreen || isFullscreenRoute(pathname);

  return (
    <div
      ref={scope}
      aria-hidden
      data-transition-overlay
      className={
        coverFullViewport
          ? "pointer-events-none fixed inset-0 z-60 flex items-center justify-center bg-primary px-6 text-center [clip-path:inset(100%_0%_0%_0%)]"
          : "pointer-events-none fixed inset-x-0 top-14 bottom-0 z-30 flex items-center justify-center bg-primary px-6 text-center [clip-path:inset(100%_0%_0%_0%)] lg:top-0 lg:right-(--sidebar-width)"
      }
    >
      <div className="flex max-w-5xl flex-col items-center gap-3">
        <span className="font-display text-[clamp(2.5rem,9vw,8rem)] leading-[0.92] tracking-tight text-balance text-primary-foreground uppercase select-none">
          {transition.title}
        </span>
        {transition.subtitle && (
          <span className="font-mono text-sm font-semibold tracking-[0.25em] text-primary-foreground/85 uppercase select-none md:text-lg">
            by {transition.subtitle}
          </span>
        )}
      </div>
    </div>
  );
}
