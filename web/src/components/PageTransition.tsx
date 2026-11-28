"use client";

import { useLenis } from "lenis/react";
import { useAnimate } from "motion/react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

const EASE = [0.76, 0, 0.24, 1] as const;
const HIDDEN_BELOW = "inset(100% 0% 0% 0%)";
const COVERING = "inset(0% 0% 0% 0%)";
const GONE_ABOVE = "inset(0% 0% 100% 0%)";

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
 * Page transition for the content area: a fuchsia panel rises from the bottom to cover the page,
 * the route changes behind it, and the panel keeps rising to reveal the new page. The menu column
 * sits outside the panel, so it never moves.
 */
export function PageTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const lenis = useLenis();
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const pending = useRef(false);

  // Cover, then navigate.
  useEffect(() => {
    const onClick = async (event: MouseEvent) => {
      // People who ask for less motion get plain navigation.
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!(link instanceof HTMLAnchorElement) || pending.current) return;
      if (!shouldTransition(event, link, new URL(window.location.href))) return;
      event.preventDefault();
      pending.current = true;
      const href = link.getAttribute("href")!;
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
    void animate(scope.current, { clipPath: [COVERING, GONE_ABOVE] }, { duration: 0.65, delay: 0.1, ease: EASE });
  }, [pathname, lenis, animate, scope]);

  return (
    <div
      ref={scope}
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-14 bottom-0 z-30 bg-primary [clip-path:inset(100%_0%_0%_0%)] lg:top-0 lg:right-(--sidebar-width)"
    />
  );
}
