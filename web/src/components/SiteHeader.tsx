"use client";

import { Cancel01Icon, Menu01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useLenis } from "lenis/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Avatar } from "@/components/Avatar";
import { BrandMark } from "@/components/BrandMark";
import { Marquee } from "@/components/Marquee";
import { NavLink } from "@/components/NavLink";
import { MARQUEE_KEY } from "@/lib/intro";
import { cn } from "@/lib/utils";

export interface SiteHeaderProps {
  current: { number: number; slug: string; theme: string } | null;
  user: {
    id: string;
    displayName: string;
    discordId: string | null;
    avatar: string | null;
  } | null;
  organizer: boolean;
}

const navLink = "font-display text-base tracking-wide uppercase no-underline transition-colors hover:text-primary";
const navLinkActive = "text-primary underline decoration-primary decoration-2 underline-offset-4";
const editionLink = "group flex min-w-0 flex-col gap-1.5 no-underline transition-colors hover:text-primary";
const editionLinkActive =
  "text-primary [&_[data-edition-primary]]:underline [&_[data-edition-primary]]:decoration-primary [&_[data-edition-primary]]:decoration-2 [&_[data-edition-primary]]:underline-offset-4 [&_[data-edition-secondary]]:text-foreground";

const marqueeListeners = new Set<() => void>();
const subscribeMarquee = (listener: () => void) => {
  marqueeListeners.add(listener);
  return () => marqueeListeners.delete(listener);
};
const getMarqueeSnapshot = () =>
  document.documentElement.dataset.marquee === "collapsed" || window.localStorage.getItem(MARQUEE_KEY) === "1";
const getMarqueeServerSnapshot = () => false;

/**
 * Fixed site header: top bar with an expandable drawer on mobile (`< lg`), and a fixed right
 * sidebar on desktop (`lg+`) whose BEATOFF logo smoothly appears once the home hero logo leaves view.
 */
export function SiteHeader({ current, user, organizer }: SiteHeaderProps) {
  const pathname = usePathname();
  const lenis = useLenis();
  const isHome = pathname === "/";
  const [heroLogoVisible, setHeroLogoVisible] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const marqueeCollapsed = useSyncExternalStore(subscribeMarquee, getMarqueeSnapshot, getMarqueeServerSnapshot);

  const showBrand = !isHome || !heroLogoVisible;

  useEffect(() => {
    if (marqueeCollapsed) {
      document.documentElement.dataset.marquee = "collapsed";
    } else {
      delete document.documentElement.dataset.marquee;
    }
  }, [marqueeCollapsed]);

  useEffect(() => {
    if (!isHome) return;
    let observer: IntersectionObserver | null = null;
    const attach = (el: Element) => {
      observer = new IntersectionObserver(
        ([entry]) => {
          setHeroLogoVisible(entry.isIntersecting);
        },
        { threshold: 0.05 },
      );
      observer.observe(el);
    };

    const target = document.querySelector("[data-home-hero-logo]");
    if (target) {
      attach(target);
      return () => observer?.disconnect();
    }
    const raf = requestAnimationFrame(() => {
      const delayed = document.querySelector("[data-home-hero-logo]");
      if (delayed) attach(delayed);
      else setHeroLogoVisible(false);
    });
    return () => {
      cancelAnimationFrame(raf);
      observer?.disconnect();
    };
  }, [isHome]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);
  const toggleMarquee = () => {
    document.documentElement.dataset.marqueeAnimate = "1";
    if (marqueeCollapsed) {
      delete document.documentElement.dataset.marquee;
      window.localStorage.removeItem(MARQUEE_KEY);
    } else {
      document.documentElement.dataset.marquee = "collapsed";
      window.localStorage.setItem(MARQUEE_KEY, "1");
    }
    marqueeListeners.forEach((l) => l());
  };
  const handleBrandClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    closeMenu();
    if (!isHome) return;
    e.preventDefault();
    if (lenis) {
      lenis.scrollTo(0);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <>
      <header
        data-site-header=""
        className="fixed inset-x-0 top-0 z-40 flex h-14 border-b border-foreground bg-background lg:inset-x-auto lg:right-0 lg:h-svh lg:w-(--sidebar-width) lg:border-b-0 lg:border-l"
      >
        {/* Mobile top bar (< lg): uncluttered logo on the left, compact action + drawer toggle on the right. */}
        <div className="flex min-w-0 flex-1 items-center justify-between gap-3 px-4 lg:hidden">
          <Link
            className={cn(
              "group flex items-center gap-2.5 no-underline transition-opacity duration-300 ease-out",
              showBrand || menuOpen ? "opacity-100" : "pointer-events-none opacity-0",
            )}
            href="/"
            aria-hidden={!showBrand && !menuOpen}
            tabIndex={showBrand || menuOpen ? undefined : -1}
            onClick={handleBrandClick}
          >
            <BrandMark size={26} />
            <span className="font-display text-lg leading-none transition-colors group-hover:text-primary">
              BEATOFF
            </span>
          </Link>

          <div className="flex shrink-0 items-center gap-2.5">
            {user ? (
              <Link
                href="/me"
                aria-label="Account"
                onClick={closeMenu}
                className="flex items-center no-underline [&_.avatar]:[--size:28px]"
              >
                <Avatar person={{ ...user, userId: user.id }} size={64} />
              </Link>
            ) : (
              <Link
                href="/signin"
                aria-label="Sign in"
                onClick={closeMenu}
                className="bg-primary px-3 py-1.5 font-display text-xs text-primary-foreground uppercase no-underline transition-colors hover:bg-foreground"
              >
                Sign in
              </Link>
            )}
            <button
              type="button"
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              onClick={() => setMenuOpen((o) => !o)}
              className="inline-flex size-9 cursor-pointer items-center justify-center border border-border bg-background text-foreground transition-colors hover:border-foreground hover:text-primary"
            >
              <HugeiconsIcon icon={menuOpen ? Cancel01Icon : Menu01Icon} size={18} strokeWidth={2} />
            </button>
          </div>
        </div>

        {/* Desktop right sidebar (lg+): logo smoothly collapses while home hero logo is in view. */}
        <div className="hidden min-w-0 flex-1 flex-col items-stretch justify-start px-6 py-8 lg:flex">
          <div
            data-sidebar-brand=""
            data-visible={showBrand ? "true" : "false"}
            aria-hidden={!showBrand}
            className={cn(
              "grid transition-[grid-template-rows,opacity,margin] duration-300 ease-out",
              showBrand ? "mb-10 grid-rows-[1fr] opacity-100" : "pointer-events-none mb-0 grid-rows-[0fr] opacity-0",
            )}
          >
            <div className="overflow-hidden">
              <Link
                className="group flex items-center gap-3 no-underline"
                href="/"
                tabIndex={showBrand ? undefined : -1}
                onClick={handleBrandClick}
              >
                <BrandMark />
                <span className="flex min-w-0 flex-col">
                  <span className="font-display text-lg leading-none transition-colors group-hover:text-primary">
                    BEATOFF
                  </span>
                  <span className="mt-1 font-script text-xs leading-none text-primary">a JLR event</span>
                </span>
              </Link>
            </div>
          </div>

          <nav className="flex flex-1 flex-col items-stretch gap-3" aria-label="Main">
            <p className="font-mono text-[0.65rem] tracking-[0.3em] text-muted-foreground uppercase">Menu</p>
            {current && (
              <NavLink className={editionLink} activeClassName={editionLinkActive} href={`/editions/${current.slug}`}>
                <span data-edition-primary="" className="font-display text-base leading-tight tracking-wide uppercase">
                  {current.theme}
                </span>{" "}
                <span
                  data-edition-secondary=""
                  className="truncate font-mono text-[0.7rem] tracking-wider text-muted-foreground uppercase transition-colors group-hover:text-foreground"
                >
                  Beatoff #{current.number}
                </span>
              </NavLink>
            )}
            <NavLink className={navLink} activeClassName={navLinkActive} href="/archive">
              Archive
            </NavLink>
            {organizer && (
              <NavLink className={navLink} activeClassName={navLinkActive} href="/organize">
                Organize
              </NavLink>
            )}
            {user ? (
              <div className="mt-auto flex flex-col items-stretch gap-3 border-t border-border pt-4">
                <NavLink
                  className="flex items-center gap-2 no-underline [&_.avatar]:[--size:28px]"
                  activeClassName="text-primary"
                  href="/me"
                >
                  <Avatar person={{ ...user, userId: user.id }} size={64} />
                  <span className={cn(navLink, "text-sm")}>{user.displayName}</span>
                </NavLink>
                <form action="/auth/signout" method="post">
                  <button
                    className="cursor-pointer font-mono text-xs tracking-widest text-muted-foreground uppercase transition-colors hover:text-primary"
                    type="submit"
                  >
                    Sign out
                  </button>
                </form>
              </div>
            ) : (
              <Link
                className="mt-auto bg-primary px-4 py-3 text-center font-display text-sm text-primary-foreground uppercase no-underline transition-colors hover:bg-foreground"
                href="/signin"
                aria-label="Sign in with Discord"
              >
                Sign in with Discord
              </Link>
            )}
          </nav>
        </div>

        {/* Clickable full-height vertical marquee edge track: collapses smoothly into a slim right-edge rail. */}
        <button
          type="button"
          data-marquee-toggle=""
          aria-expanded={!marqueeCollapsed}
          aria-label={marqueeCollapsed ? "Show sidebar marquee" : "Hide sidebar marquee"}
          title={marqueeCollapsed ? "Show BEATOFF marquee" : "Hide BEATOFF marquee"}
          onClick={toggleMarquee}
          className="group relative hidden h-full w-14 shrink-0 cursor-pointer overflow-hidden border-l border-foreground bg-background p-0 text-foreground transition-[background-color,border-color] duration-200 ease-out hover:bg-primary/10 lg:flex"
        >
          <span data-marquee-content="" aria-hidden="true" className="flex h-full w-14 shrink-0">
            <Marquee
              vertical
              separator={false}
              duration={24}
              items={["BEATOFF", "BEATOFF"]}
              itemClassName={(i) => (i % 2 ? "text-outline" : "")}
              className="flex h-full w-14 font-display text-[2.75rem] leading-none"
            />
          </span>
          <span
            data-marquee-rail=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0"
          >
            <span className="h-12 w-0.5 bg-foreground/50 transition-colors group-hover:bg-primary" />
          </span>
        </button>
      </header>

      {/* Mobile slide-down menu panel (< lg) */}
      {menuOpen && (
        <>
          <div aria-hidden onClick={closeMenu} className="fixed inset-0 top-14 z-30 bg-background/75 lg:hidden" />
          <nav
            id="mobile-nav"
            aria-label="Mobile menu"
            className="fixed inset-x-0 top-14 z-40 flex flex-col gap-4 border-b border-foreground bg-background px-5 py-5 shadow-2xl lg:hidden"
          >
            <p className="font-mono text-[0.65rem] tracking-[0.3em] text-muted-foreground uppercase">Menu</p>
            <div className="flex flex-col gap-3">
              {current && (
                <NavLink
                  className={editionLink}
                  activeClassName={editionLinkActive}
                  href={`/editions/${current.slug}`}
                  onClick={closeMenu}
                >
                  <span
                    data-edition-primary=""
                    className="font-display text-base leading-tight tracking-wide uppercase"
                  >
                    {current.theme}
                  </span>{" "}
                  <span
                    data-edition-secondary=""
                    className="truncate font-mono text-[0.7rem] tracking-wider text-muted-foreground uppercase transition-colors group-hover:text-foreground"
                  >
                    Beatoff #{current.number}
                  </span>
                </NavLink>
              )}
              <NavLink className={navLink} activeClassName={navLinkActive} href="/archive" onClick={closeMenu}>
                Archive
              </NavLink>
              {organizer && (
                <NavLink className={navLink} activeClassName={navLinkActive} href="/organize" onClick={closeMenu}>
                  Organize
                </NavLink>
              )}
            </div>

            <div className="border-t border-border pt-4">
              {user ? (
                <div className="flex items-center justify-between gap-4">
                  <NavLink
                    className="flex min-w-0 items-center gap-2.5 no-underline [&_.avatar]:[--size:30px]"
                    activeClassName="text-primary"
                    href="/me"
                    onClick={closeMenu}
                  >
                    <Avatar person={{ ...user, userId: user.id }} size={64} />
                    <span className={cn(navLink, "truncate text-sm")}>{user.displayName}</span>
                  </NavLink>
                  <form action="/auth/signout" method="post">
                    <button
                      className="cursor-pointer border border-border px-3 py-1.5 font-mono text-xs tracking-widest text-muted-foreground uppercase transition-colors hover:border-foreground hover:text-primary"
                      type="submit"
                    >
                      Sign out
                    </button>
                  </form>
                </div>
              ) : (
                <Link
                  className="block w-full bg-primary px-4 py-3 text-center font-display text-sm text-primary-foreground uppercase no-underline transition-colors hover:bg-foreground"
                  href="/signin"
                  onClick={closeMenu}
                >
                  Sign in with Discord
                </Link>
              )}
            </div>
          </nav>
        </>
      )}
    </>
  );
}
