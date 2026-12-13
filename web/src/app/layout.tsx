import type { Metadata } from "next";
import { Dela_Gothic_One, Inter, JetBrains_Mono, Permanent_Marker } from "next/font/google";
import Link from "next/link";
import Script from "next/script";
import { JOSELURU_DISCORD_URL } from "@/lib/community";
import { PageTransition } from "@/components/PageTransition";
import { SiteHeader } from "@/components/SiteHeader";
import { getCurrentUser, isOrganizer } from "@/lib/auth";
import { getCurrentEdition } from "@/lib/data";
import { INTRO_SKIP_SCRIPT } from "@/lib/intro";
import { siteMetadataBase } from "@/lib/poster";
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
          <SiteHeader
            current={current ? { number: current.number, slug: current.slug, theme: current.theme } : null}
            user={
              user
                ? { id: user.id, displayName: user.displayName, discordId: user.discordId, avatar: user.avatar }
                : null
            }
            organizer={isOrganizer(user)}
          />

          <PageTransition />

          <div data-site-shell="" className="flex min-h-svh flex-col pt-14 lg:pt-0 lg:pr-(--sidebar-width)">
            <div className="flex-1">{children}</div>

            <footer className="mt-auto border-t border-foreground">
              <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-6 font-mono text-xs tracking-wide text-muted-foreground md:px-10">
                <span>Beatoff is run by the JoseLuRu Discord community.</span>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                  <a
                    className="text-foreground no-underline transition-colors hover:text-primary"
                    href={JOSELURU_DISCORD_URL}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Join Discord ↗
                  </a>
                  <Link className="text-foreground no-underline transition-colors hover:text-primary" href="/credits">
                    Credits
                  </Link>
                  <Link className="text-foreground no-underline transition-colors hover:text-primary" href="/archive">
                    Every past edition
                  </Link>
                </div>
              </div>
            </footer>
          </div>
        </Providers>
      </body>
    </html>
  );
}
