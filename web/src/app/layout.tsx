import type { Metadata } from "next";
import Link from "next/link";
import { Big_Shoulders, Schibsted_Grotesk } from "next/font/google";
import { getCurrentUser, isOrganizer } from "@/lib/auth";
import { getCurrentEdition } from "@/lib/data";
import { Avatar } from "@/components/Avatar";
import "./globals.css";
import "./app.css";

// Variable font with an optical-size axis: large headings get the display cut automatically.
const display = Big_Shoulders({
  subsets: ["latin"],
  weight: "variable",
  axes: ["opsz"],
  variable: "--font-display",
  adjustFontFallback: false,
});
const body = Schibsted_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
});

export const metadata: Metadata = {
  title: { default: "Beatoff", template: "%s · Beatoff" },
  description: "Beatoff, the music-making event of the JoseLuRu Discord community.",
};

// Every page reads live data (phases, votes, sessions).
export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [user, current] = await Promise.all([getCurrentUser(), getCurrentEdition()]);

  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <header className="site-header wrap">
          <Link className="brand" href="/">
            <span className="brand-mark">Beatoff</span>
            <span className="brand-byline">a JLR community event</span>
          </Link>
          <nav className="site-nav" aria-label="Main">
            {current && (
              <Link className="nav-link" href={`/editions/${current.slug}`}>
                Beatoff #{current.number}
              </Link>
            )}
            <Link className="nav-link" href="/archive">
              Archive
            </Link>
            {isOrganizer(user) && (
              <Link className="nav-link" href="/organize">
                Organize
              </Link>
            )}
            {user ? (
              <>
                <Link className="user-chip" href={`/me`}>
                  <Avatar person={{ ...user, userId: user.id }} size={64} />
                  <span className="nav-link">{user.displayName}</span>
                </Link>
                <form className="signout-form" action="/auth/signout" method="post">
                  <button className="linklike" type="submit">
                    Sign out
                  </button>
                </form>
              </>
            ) : (
              <Link className="btn btn-discord" href="/signin">
                Sign in with Discord
              </Link>
            )}
          </nav>
        </header>

        {children}

        <footer className="site-footer wrap">
          <span>Beatoff is run by the JoseLuRu Discord community.</span>
          <Link href="/archive">Every past edition</Link>
        </footer>
      </body>
    </html>
  );
}
