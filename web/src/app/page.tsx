import Link from "next/link";
import { Countdown } from "@/components/Countdown";
import { IntroGate } from "@/components/home/Intro";
import { Reveal, RevealLetters, SplitHeading } from "@/components/home/Reveal";
import { Marquee } from "@/components/Marquee";
import { Timeline } from "@/components/Timeline";
import { type EditionWithPhase, getArchive, getCurrentEdition, getEditionEntries } from "@/lib/data";
import { formatDate, formatMonthYear } from "@/lib/format";
import { type Phase, PHASE_LABEL } from "@/lib/phase";
import { cn } from "@/lib/utils";
import { thumbnailUrl } from "@/lib/youtube";

// Shared page rhythm: every block uses the same side padding and the same thin white rules.
const pad = "px-4 md:px-10";
const label = "font-mono text-[0.7rem] font-medium tracking-[0.25em] uppercase";
const sectionTitle = "font-display text-5xl leading-[0.9] uppercase md:text-7xl";
const heroTitle = "max-w-4xl font-display text-[clamp(2rem,4.6vw,4.5rem)] leading-[0.95] text-balance uppercase";
const action =
  "inline-flex h-12 items-center px-6 font-display text-sm uppercase no-underline transition-colors md:h-14 md:px-8 md:text-base";
const primaryAction = cn(action, "bg-primary text-primary-foreground hover:bg-foreground hover:text-background");
const ghostAction = cn(action, "border border-foreground text-foreground hover:bg-foreground hover:text-background");

const STEPS = [
  { title: "Sign in", text: "Use your Discord account. It's the only way in." },
  { title: "Team up or go solo", text: "The captain submits the entry and invites teammates with a link." },
  { title: "Make the track", text: "Put it on YouTube and submit the link before submissions close." },
  { title: "Vote", text: "Members of the JLR server score every entry. Results drop when voting closes." },
];

/** A tilted sticker label, like the section tags on an anime site. */
function Tag({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-block -rotate-3 bg-pop px-3 py-1 font-display text-sm text-pop-foreground uppercase md:text-base",
        className,
      )}
    >
      {children}
    </span>
  );
}

export default async function HomePage() {
  const [current, archive] = await Promise.all([getCurrentEdition(), getArchive()]);
  const past = archive.filter((a) => a.edition.id !== current?.id || current.phase === "results");

  return (
    <IntroGate>
      <main>
        {current ? <Hero edition={current} /> : <NoEdition />}

        <Marquee
          duration={70}
          className="border-b border-foreground bg-primary py-3 font-display text-xl text-primary-foreground uppercase md:text-3xl"
          items={tapeItems(current)}
        />

        {current && current.phase !== "results" && (
          <section
            className={cn(pad, "grid gap-10 border-b border-foreground py-20 md:py-28 lg:grid-cols-[1fr_2fr]")}
            aria-label={`Beatoff #${current.number} schedule`}
          >
            <Reveal className="flex flex-col items-start gap-5 lg:sticky lg:top-10 lg:self-start">
              <Tag>Schedule</Tag>
              <h2 className={sectionTitle}>Beatoff #{current.number}</h2>
              <p className="-rotate-2 font-script text-2xl text-primary">mark your calendar!</p>
            </Reveal>
            <Reveal delay={0.1} className="home-timeline">
              <Timeline edition={current} />
            </Reveal>
          </section>
        )}

        <section className="border-b border-foreground bg-primary text-primary-foreground" aria-labelledby="how-title">
          <Reveal className={cn(pad, "flex flex-col items-start gap-5 py-16 md:py-20")}>
            <Tag className="bg-background text-foreground">How it works</Tag>
            <h2 className={sectionTitle} id="how-title">
              Four steps to the stage
            </h2>
          </Reveal>
          <ol className="grid border-t border-primary-foreground sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, i) => (
              <li
                key={step.title}
                className="group border-b border-primary-foreground transition-colors duration-300 hover:bg-background hover:text-foreground sm:odd:border-r lg:border-r lg:border-b-0 lg:last:border-r-0"
              >
                <Reveal delay={i * 0.08} className="flex h-full flex-col gap-6 p-6 sm:min-h-72 sm:gap-10 md:p-8">
                  <span className="text-outline font-display text-7xl leading-none transition-colors group-hover:text-primary">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="mt-auto flex flex-col gap-3">
                    <h3 className="font-display text-2xl leading-tight uppercase">{step.title}</h3>
                    <p className="text-sm font-medium">{step.text}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </section>

        <section className={cn(pad, "py-20 md:py-28")} id="past" aria-labelledby="past-title">
          <Reveal className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <div className="flex flex-col items-start gap-5">
              <Tag>The archive</Tag>
              <h2 className={sectionTitle} id="past-title">
                Past editions
              </h2>
            </div>
            <Link
              className="font-display text-sm uppercase underline decoration-primary decoration-2 underline-offset-8 transition-colors hover:text-primary"
              href="/archive"
            >
              See the full archive
            </Link>
          </Reveal>
          {past.length === 0 ? (
            <Reveal>
              <p className="border border-foreground p-10 text-center text-muted-foreground">
                <b className="block font-display text-2xl text-foreground uppercase">No results yet.</b>Editions show up
                here once their results are published.
              </p>
            </Reveal>
          ) : (
            <ul className="flex flex-col border-t border-foreground">
              {past.slice(0, 4).map(({ edition, winners, entryCount }, i) => (
                <li key={edition.id} className="border-b border-foreground">
                  <Reveal delay={i * 0.06} y={20}>
                    <Link
                      className="past-row group relative isolate grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-3 py-5 no-underline lg:grid-cols-[5rem_12rem_1fr_auto] lg:gap-8"
                      href={`/editions/${edition.slug}/results`}
                    >
                      {/* Fuchsia wipe on hover. */}
                      <span className="absolute inset-0 -z-10 origin-left scale-x-0 bg-primary transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100" />
                      <span className="hidden font-display text-4xl transition-colors group-hover:text-primary-foreground lg:block lg:pl-3">
                        {String(edition.number).padStart(2, "0")}
                      </span>
                      <div className="past-thumb relative aspect-video w-28 overflow-hidden border border-foreground bg-muted md:w-48">
                        {winners[0] && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={thumbnailUrl(winners[0].youtubeId)}
                            alt=""
                            loading="lazy"
                            className="absolute inset-0 size-full object-cover grayscale transition duration-500 group-hover:grayscale-0"
                          />
                        )}
                      </div>
                      <div className="flex min-w-0 flex-col gap-1 transition-colors group-hover:text-primary-foreground">
                        <p className="past-meta font-mono text-xs tracking-wide text-muted-foreground group-hover:text-primary-foreground">
                          Beatoff #{edition.number}, {formatMonthYear(edition.resultsPublishedAt)}. {entryCount} entries
                        </p>
                        <p className="font-display text-xl uppercase md:text-3xl">{edition.theme}</p>
                        {winners.length > 0 && (
                          <p className="past-winner text-sm text-muted-foreground group-hover:text-primary-foreground">
                            Won by{" "}
                            {winners.map((w, j) => (
                              <span key={w.id}>
                                {j > 0 && " and "}
                                <b className="text-foreground group-hover:text-primary-foreground">{w.teamName}</b> with
                                “{w.title}”
                              </span>
                            ))}
                          </p>
                        )}
                      </div>
                      <span className="col-span-2 font-display text-xs uppercase transition-colors group-hover:text-primary-foreground lg:col-span-1 lg:pr-4">
                        See results →
                      </span>
                    </Link>
                  </Reveal>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </IntroGate>
  );
}

/** Words for the fuchsia tape under the hero, tuned to the current phase. */
function tapeItems(current: EditionWithPhase | null) {
  if (!current) return ["Beatoff", "Coming soon", "Stay tuned"];
  return [`Beatoff #${current.number}`, PHASE_LABEL[current.phase], current.theme];
}

const COUNTDOWNS: Partial<Record<Phase, [keyof EditionWithPhase, string]>> = {
  announced: ["submissionsOpenAt", "Submissions open on"],
  submissions: ["submissionsCloseAt", "Submissions close on"],
  review: ["votingOpenAt", "Voting opens on"],
  voting: ["votingCloseAt", "Voting closes on"],
};

async function Hero({ edition: e }: { edition: EditionWithPhase }) {
  const entries = e.phase === "submissions" ? await getEditionEntries(e.id) : [];
  const live = e.phase === "submissions" || e.phase === "voting";
  const [field, countdownLabel] = COUNTDOWNS[e.phase] ?? [];
  const countdownTo = field ? (e[field] as Date | null) : null;

  return (
    <HeroFrame
      labelledBy="theme"
      strip={
        <>
          <span className="font-display">Beatoff #{e.number}</span>
          <span
            data-live={live || undefined}
            className={cn("inline-flex items-center gap-2", live ? "text-pop" : "text-muted-foreground")}
          >
            {live && <span className="size-2 animate-pulse bg-pop" />}
            {PHASE_LABEL[e.phase]}
          </span>
        </>
      }
    >
      <div className={cn(pad, "flex flex-col items-start gap-6 border-foreground py-8 md:py-10 lg:border-r")}>
        <Reveal y={12}>
          <Tag>This edition’s theme</Tag>
        </Reveal>
        <SplitHeading id="theme" text={e.theme} delay={0.15} className={heroTitle} />
        {e.description && (
          <Reveal delay={0.35}>
            <p data-brief className="max-w-xl text-base text-muted-foreground md:text-lg">
              {e.description}
            </p>
          </Reveal>
        )}
      </div>

      <Reveal delay={0.45} className={cn(pad, "flex flex-col justify-between gap-8 py-8 md:py-10")}>
        {countdownTo && (
          <Countdown to={countdownTo.toISOString()} label={`${countdownLabel} ${formatDate(countdownTo, true)}`} />
        )}

        <div className="flex flex-wrap gap-3">
          {e.phase === "submissions" && (
            <Link data-action className={primaryAction} href={`/editions/${e.slug}/submit`}>
              Submit your entry
            </Link>
          )}
          {e.phase === "voting" && (
            <Link data-action className={primaryAction} href={`/editions/${e.slug}/vote`}>
              Vote now
            </Link>
          )}
          {e.phase === "results" && (
            <Link data-action className={primaryAction} href={`/editions/${e.slug}/results`}>
              See the results
            </Link>
          )}
          {(e.phase === "review" || e.phase === "voting" || e.phase === "tallying") && (
            <Link data-action className={ghostAction} href={`/editions/${e.slug}`}>
              Listen to the entries
            </Link>
          )}
          {(e.phase === "announced" || e.phase === "submissions") && (
            <Link data-action className={ghostAction} href={`/editions/${e.slug}`}>
              Read the rules
            </Link>
          )}
        </div>

        {e.phase === "submissions" && (
          <p className="font-mono text-xs text-muted-foreground">
            {entries.length === 0
              ? "No teams have submitted yet."
              : `${entries.length} ${entries.length === 1 ? "team has" : "teams have"} submitted so far.`}{" "}
            Entries go public when submissions close.
          </p>
        )}
        {e.phase === "tallying" && (
          <p className="font-mono text-xs text-muted-foreground">
            Voting is closed. The organizers are getting the results ready.
          </p>
        )}
      </Reveal>
    </HeroFrame>
  );
}

function NoEdition() {
  return (
    <HeroFrame strip={<span className="font-display">Beatoff</span>}>
      <div className={cn(pad, "flex flex-col items-start gap-6 py-8 md:py-10 lg:col-span-2")}>
        <SplitHeading text="The next Beatoff is on its way" className={heroTitle} />
        <Reveal delay={0.35}>
          <p className="max-w-xl text-base text-muted-foreground md:text-lg">
            Keep an eye on the announcements channel in the JLR Discord. The theme drops here as soon as it’s out.
          </p>
        </Reveal>
      </div>
    </HeroFrame>
  );
}

/**
 * The first screen, laid out like a gig flyer: a strip of labels, the name set as large as the
 * column allows with a hand-written accent, then the edition's details in ruled cells.
 */
function HeroFrame({
  children,
  strip,
  labelledBy,
}: {
  children: React.ReactNode;
  strip: React.ReactNode;
  labelledBy?: string;
}) {
  return (
    <section
      className="flex min-h-[calc(100svh-3.5rem)] flex-col border-b border-foreground lg:min-h-svh"
      aria-labelledby={labelledBy}
    >
      <div
        className={cn(
          pad,
          label,
          "flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-foreground py-3",
        )}
      >
        {strip}
        <span className="hidden text-muted-foreground sm:inline">A JLR community event</span>
      </div>

      {/* The name stacked on two lines, sized to the column (viewport minus the menu) so BEAT
          spans it edge to edge, and capped by height so the details still fit on screen. */}
      <div
        className={cn(
          pad,
          "flex flex-col pt-6 font-display md:pt-8",
          "[--col:calc(100vw-2rem)] md:[--col:calc(100vw-5rem)] lg:[--col:calc(100vw-var(--sidebar-width)-5rem)]",
          "text-[min(calc(var(--col)/3.6),27svh)] leading-[0.82]",
        )}
      >
        <RevealLetters text="BEAT" delay={0.05} />
        <div className="flex items-end gap-6">
          <RevealLetters text="OFF" delay={0.25} className="text-primary" />
          <Reveal delay={0.8} y={0} className="mb-[0.12em] -rotate-6">
            <p aria-hidden className="font-script text-[0.16em] leading-none text-pop">
              make some
              <br />
              noise!
            </p>
          </Reveal>
        </div>
      </div>

      <div className="mt-auto grid border-t border-foreground lg:grid-cols-[1.6fr_1fr]">{children}</div>
    </section>
  );
}
