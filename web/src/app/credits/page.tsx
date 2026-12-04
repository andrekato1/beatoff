import { JOSELURU_DISCORD_URL } from "@/lib/community";

export const metadata = {
  title: "Credits",
  description: "The people who run, build, and support Beatoff and the JoseLuRu Discord community.",
};

interface CreditPerson {
  name: string;
  role: string;
  discord: string;
  link?: { label: string; href: string };
}

const CORE_CREDITS: CreditPerson[] = [
  {
    name: "JoseLuRu",
    role: "Server owner",
    discord: "@joseluru",
  },
  {
    name: "LGN",
    role: "Backend / Infra",
    discord: "@.lgn",
    link: { label: "GitHub @andrekato1", href: "https://github.com/andrekato1" },
  },
  {
    name: "JoJaoJoao",
    role: "Frontend",
    discord: "@jojaojoao",
    link: { label: "GitHub @jj0han", href: "https://github.com/jj0han" },
  },
  {
    name: "Kiên Lê",
    role: "Poster",
    discord: "@kienle09",
    link: { label: "X @kienleese", href: "https://x.com/kienleese" },
  },
];

const HELPERS = [
  { name: "Skuff", discord: "@_skuff" },
  { name: "Xavier", discord: "@therealbuilding" },
  { name: "RedAsh", discord: "@redash_" },
  { name: "DomAdla", discord: "@domadla" },
];

export default function CreditsPage() {
  return (
    <main className="page wrap page-narrow pb-24">
      <p className="hero-edition">JoseLuRu Community</p>
      <h1 className="page-title">Credits</h1>
      <p className="page-lede">
        Beatoff is a community music-making event born in the JoseLuRu Discord server, built and kept running by
        friends.
      </p>

      <div className="mt-7 flex flex-wrap items-center gap-3">
        <a className="btn btn-primary" href={JOSELURU_DISCORD_URL} target="_blank" rel="noreferrer">
          Join JoseLuRu Discord ↗
        </a>
      </div>

      <section className="section" aria-labelledby="team-credits-title">
        <h2 className="section-title" id="team-credits-title">
          Team
        </h2>
        <ul className="mt-5 grid gap-4 sm:grid-cols-2" style={{ listStyle: "none", padding: 0 }}>
          {CORE_CREDITS.map((person) => (
            <li
              key={person.name}
              className="flex flex-col justify-between gap-4 border border-foreground/40 bg-background p-5"
            >
              <div className="flex flex-col gap-1.5">
                <span className="font-mono text-[0.7rem] tracking-[0.2em] text-primary uppercase">{person.role}</span>
                <h3 className="m-0 font-display text-2xl leading-tight uppercase">{person.name}</h3>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono text-xs text-muted-foreground">
                <span>Discord {person.discord}</span>
                {person.link && (
                  <a
                    href={person.link.href}
                    target="_blank"
                    rel="noreferrer"
                    className="text-foreground underline decoration-primary decoration-2 underline-offset-4 transition-colors hover:text-pop"
                  >
                    {person.link.label} ↗
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="section" aria-labelledby="helpers-title">
        <h2 className="section-title" id="helpers-title">
          Helpers &amp; feedback
        </h2>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2" style={{ listStyle: "none", padding: 0 }}>
          {HELPERS.map((helper) => (
            <li
              key={helper.name}
              className="flex items-baseline justify-between gap-4 border border-border bg-background px-5 py-4"
            >
              <span className="font-display text-lg uppercase">{helper.name}</span>
              <span className="font-mono text-xs text-muted-foreground">Discord {helper.discord}</span>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
