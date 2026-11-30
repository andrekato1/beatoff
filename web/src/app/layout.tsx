import type { Metadata } from "next";
import { Dela_Gothic_One, Inter, JetBrains_Mono, Permanent_Marker } from "next/font/google";
import Link from "next/link";
import Script from "next/script";
import { Avatar } from "@/components/Avatar";
import { Marquee } from "@/components/Marquee";
import { PageTransition } from "@/components/PageTransition";
import { getCurrentUser, isOrganizer } from "@/lib/auth";
import { getCurrentEdition } from "@/lib/data";
import { INTRO_SKIP_SCRIPT } from "@/lib/intro";
import { siteMetadataBase } from "@/lib/poster";
import { cn } from "@/lib/utils";
import { Providers } from "./providers";
import "./tailwind.css";

// Heavy display face for loud titles, a marker for hand-written accents, Inter for reading,
// and a mono for small labels and numbers.
const display = Dela_Gothic_One({ subsets: ["latin"], weight: "400", variable: "--font-display" });
const script = Permanent_Marker({ subsets: ["latin"], weight: "400", variable: "--font-script" });
const sans = Inter({ subsets: ["latin"], variable: "--font-sans" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  metadataBase: siteMetadataBase(),
  title: { default: "Beatoff", template: "%s · Beatoff" },
  description: "Beatoff, the music-making event of the JoseLuRu Discord community.",
};

// Every page reads live data (phases, votes, sessions).
export const dynamic = "force-dynamic";

const navLink =
  "font-display text-sm tracking-wide uppercase no-underline transition-colors hover:text-primary lg:text-base";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [user, current] = await Promise.all([getCurrentUser(), getCurrentEdition()]);

  return (
    // INTRO_SKIP_SCRIPT sets data-intro on <html> before hydration.
    <html
      lang="en"
      suppressHydrationWarning
      className={`dark antialiased ${display.variable} ${script.variable} ${sans.variable} ${mono.variable}`}
    >
      <body>
        <Script id="intro-skip" strategy="beforeInteractive">
          {INTRO_SKIP_SCRIPT}
        </Script>
        <Providers>
          {/* A bar across the top on small screens; a fixed menu column on the right from lg up. */}
          <header className="fixed inset-x-0 top-0 z-40 flex h-14 border-b border-foreground bg-background lg:inset-x-auto lg:right-0 lg:h-svh lg:w-(--sidebar-width) lg:border-b-0 lg:border-l">
            <div className="flex min-w-0 flex-1 items-center justify-between gap-4 px-4 lg:flex-col lg:items-stretch lg:justify-start lg:gap-10 lg:px-6 lg:py-8">
              <Link className="group flex flex-col no-underline" href="/">
                <span className="font-display text-lg leading-none transition-colors group-hover:text-primary lg:text-2xl">
                  BEATOFF
                </span>
                <span className="mt-1 hidden font-script text-sm text-primary lg:block">a JLR community event</span>
              </Link>
              <nav
                className="flex items-center gap-4 sm:gap-6 lg:flex-1 lg:flex-col lg:items-stretch lg:gap-3"
                aria-label="Main"
              >
                <p className="hidden font-mono text-[0.65rem] tracking-[0.3em] text-muted-foreground uppercase lg:block">
                  Menu
                </p>
                {current && (
                  <Link className={cn(navLink, "hidden sm:inline")} href={`/editions/${current.slug}`}>
                    Beatoff #{current.number}
                  </Link>
                )}
                <Link className={navLink} href="/archive">
                  Archive
                </Link>
                {isOrganizer(user) && (
                  <Link className={navLink} href="/organize">
                    Organize
                  </Link>
                )}
                {user ? (
                  <div className="flex items-center gap-4 lg:mt-auto lg:flex-col lg:items-stretch lg:gap-3 lg:border-t lg:border-border lg:pt-4">
                    <Link className="flex items-center gap-2 no-underline [&_.avatar]:[--size:28px]" href="/me">
                      <Avatar person={{ ...user, userId: user.id }} size={64} />
                      <span className={cn(navLink, "hidden sm:inline lg:text-sm")}>{user.displayName}</span>
                    </Link>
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
                    className="bg-primary px-3 py-2 font-display text-xs text-primary-foreground uppercase no-underline transition-colors hover:bg-foreground lg:mt-auto lg:px-4 lg:py-3 lg:text-center lg:text-sm"
                    href="/signin"
                    aria-label="Sign in with Discord"
                  >
                    Sign in<span className="hidden sm:inline"> with Discord</span>
                  </Link>
                )}
              </nav>
            </div>
            {/* The name stacked down the edge, alternating filled and outlined. */}
            <Marquee
              vertical
              separator={false}
              duration={24}
              items={["BEATOFF", "BEATOFF"]}
              itemClassName={(i) => (i % 2 ? "text-outline" : "")}
              className="hidden w-14 shrink-0 border-l border-foreground font-display text-[2.75rem] leading-none lg:flex"
            />
          </header>

          <PageTransition />

          <div className="pt-14 lg:pt-0 lg:pr-(--sidebar-width)">
            {children}

            <footer className="border-t border-foreground">
              <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-6 font-mono text-xs tracking-wide text-muted-foreground md:px-10">
                <span>Beatoff is run by the JoseLuRu Discord community.</span>
                <Link className="text-foreground no-underline transition-colors hover:text-primary" href="/archive">
                  Every past edition
                </Link>
              </div>
            </footer>
          </div>
        </Providers>
      </body>
    </html>
  );
}
