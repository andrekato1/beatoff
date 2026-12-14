import type { Metadata } from "next";
import Link from "next/link";
import { AvatarStack } from "@/components/Avatar";
import { Countdown } from "@/components/Countdown";
import { IntroGate } from "@/components/home/Intro";
import { PastReel } from "@/components/home/PastReel";
import { PhasePreviewBar } from "@/components/home/PhasePreviewBar";
import { Reveal, RevealLetters, ScriptWrite, SplitHeading } from "@/components/home/Reveal";
import { Marquee } from "@/components/Marquee";
import { Timeline } from "@/components/Timeline";
import { Video } from "@/components/Video";
import type { Criterion } from "@/db/schema";
import {
  type EditionWithPhase,
  type EntryWithTeam,
  getCriteria,
  getCurrentEdition,
  getEditionEntries,
  getPastEntries,
  getPublishedResults,
  type ResultRow,
} from "@/lib/data";
import { formatDate } from "@/lib/format";
import { applyPhasePreview, parsePreviewPhase, shuffleItems } from "@/lib/home-preview";
import { type Phase, PHASE_LABEL } from "@/lib/phase";
import { editionSocialMetadata } from "@/lib/poster";
import { cn } from "@/lib/utils";

// Shared page rhythm: every block uses the same side padding and the same thin white rules.
const pad = "px-4 md:px-10";
const sectionTitle = "font-display text-5xl leading-[0.9] uppercase md:text-7xl";
const heroTitle = "max-w-3xl font-display text-[clamp(1.65rem,3.2vw,3.25rem)] leading-[0.95] text-balance uppercase";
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

type StageData = {
  criteria: Criterion[];
  entries: EntryWithTeam[];
  ranked: ResultRow[];
  awards: { id: string; label: string }[];
};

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

/** Loads only the edition data needed by the active stage's hero module and below-the-fold sections. */
async function loadStageData(edition: EditionWithPhase, previewing: boolean): Promise<StageData> {
  if (edition.phase === "announced") {
    return { criteria: await getCriteria(edition.id), entries: [], ranked: [], awards: [] };
  }
  if (edition.phase === "results") {
    const published = await getPublishedResults(edition.id);
    let ranked = published.ranked;
    if (ranked.length === 0 && previewing) {
      const entries = await getEditionEntries(edition.id);
      ranked = entries.map((entry, i) => ({
        ...entry,
        placement: i + 1,
        overall: Number((4.8 - i * 0.3).toFixed(2)),
        criterionScores: {},
      }));
    }
    return { criteria: [], entries: [], ranked, awards: published.awards };
  }
  return { criteria: [], entries: await getEditionEntries(edition.id), ranked: [], awards: [] };
}

export async function generateMetadata(): Promise<Metadata> {
  const current = await getCurrentEdition();
  if (!current?.posterUrl) return {};
  return editionSocialMetadata({
    title: `Beatoff #${current.number}: ${current.theme}`,
    description: current.description || "Beatoff, the music-making event of the JoseLuRu Discord community.",
    posterUrl: current.posterUrl,
    posterAlt: `Beatoff #${current.number}: ${current.theme} poster`,
  });
}

export default async function HomePage({ searchParams }: { searchParams?: Promise<{ phase?: string }> } = {}) {
  const isDev = process.env.NODE_ENV === "development";
  const sp = searchParams ? await searchParams : {};
  const previewPhase = isDev ? parsePreviewPhase(sp.phase) : null;

  const liveCurrent = await getCurrentEdition();
  const pastEntries = await getPastEntries(liveCurrent?.id);
  const current = liveCurrent && previewPhase ? applyPhasePreview(liveCurrent, previewPhase) : liveCurrent;
  const stage = current ? await loadStageData(current, previewPhase !== null) : null;
  const shuffledPast = shuffleItems(pastEntries);
  const showHowItWorks = !current || current.phase === "announced" || current.phase === "submissions";

  const extraWinners = stage ? stage.ranked.filter((r) => r.placement === 1).slice(1) : [];
  const runnersUp = stage ? stage.ranked.filter((r) => r.placement > 1 && r.placement <= 3) : [];
  const showPodiumBand =
    current?.phase === "results" &&
    stage !== null &&
    (extraWinners.length > 0 || runnersUp.length > 0 || stage.awards.length > 0);

  return (
    <IntroGate>
      <main>
        {isDev && liveCurrent && <PhasePreviewBar active={previewPhase} livePhase={liveCurrent.phase} />}

        {current && stage ? <Hero edition={current} stage={stage} /> : <NoEdition />}

        <Marquee
          duration={70}
          className="border-b border-foreground bg-primary py-3 font-display text-xl text-primary-foreground uppercase md:text-3xl"
          items={tapeItems(current)}
        />

        {current?.phase === "voting" && stage && stage.entries.length > 0 && (
          <section className={cn(pad, "border-b border-foreground py-16 md:py-24")} aria-label="Entries in voting">
            <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-6">
              <div className="flex flex-col items-start gap-4">
                <Tag>Listen & judge</Tag>
                <h2 className={sectionTitle}>
                  {stage.entries.length} {stage.entries.length === 1 ? "track" : "tracks"} on the ballot
                </h2>
              </div>
              <Link className={primaryAction} href={`/editions/${current.slug}/vote`}>
                Open the ballot →
              </Link>
            </Reveal>
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {stage.entries.map((entry) => (
                <EntryShowcaseCard key={entry.id} entry={entry} />
              ))}
            </div>
          </section>
        )}

        {showPodiumBand && current && stage && (
          <section className={cn(pad, "border-b border-foreground py-16 md:py-24")} aria-label="Results podium">
            <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-6">
              <div className="flex flex-col items-start gap-4">
                <Tag>Podium & awards</Tag>
                <h2 className={sectionTitle}>Beatoff #{current.number} standings</h2>
              </div>
              <Link className={primaryAction} href={`/editions/${current.slug}/results`}>
                See full rankings →
              </Link>
            </Reveal>
            <div className="flex flex-col gap-6">
              {extraWinners.length > 0 && (
                <div className="grid gap-6 md:grid-cols-2">
                  {extraWinners.map((w) => (
                    <article key={w.id} className="flex flex-col gap-4 border border-foreground p-5">
                      <span className="self-start bg-pop px-2.5 py-1 font-display text-xs text-pop-foreground uppercase">
                        #1 Joint winner
                      </span>
                      <div className="border border-foreground/40">
                        <Video id={w.youtubeId} title={w.title} embeddable={w.embeddable} />
                      </div>
                      <Link
                        href={`/entries/${w.id}`}
                        data-transition-title={w.title}
                        data-transition-subtitle={w.teamName}
                        className="font-display text-2xl uppercase no-underline transition-colors hover:text-primary"
                      >
                        {w.title}
                      </Link>
                      <div className="flex items-center gap-3">
                        <AvatarStack team={w.teamName} members={w.members} />
                        <span className="font-mono text-xs text-muted-foreground">{w.teamName}</span>
                      </div>
                    </article>
                  ))}
                </div>
              )}

              {runnersUp.length > 0 && (
                <div className="grid gap-4 md:grid-cols-2">
                  {runnersUp.map((r) => (
                    <Link
                      key={r.id}
                      href={`/entries/${r.id}`}
                      data-transition-title={r.title}
                      data-transition-subtitle={r.teamName}
                      className="group flex items-center justify-between gap-4 border border-foreground p-5 no-underline transition-colors hover:bg-primary hover:text-primary-foreground"
                    >
                      <div className="flex min-w-0 items-center gap-4">
                        <span className="font-display text-3xl leading-none">#{r.placement}</span>
                        <div className="min-w-0">
                          <p className="truncate font-display text-lg uppercase">{r.title}</p>
                          <p className="font-mono text-xs text-muted-foreground group-hover:text-primary-foreground">
                            {r.teamName}
                          </p>
                        </div>
                      </div>
                      {r.overall !== null && (
                        <span className="font-mono text-xs tracking-wider uppercase">{r.overall.toFixed(2)}</span>
                      )}
                    </Link>
                  ))}
                </div>
              )}

              {stage.awards.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {stage.awards.map((a) => (
                    <span
                      key={a.id}
                      className="border border-primary px-3 py-1 font-mono text-xs tracking-wider text-primary uppercase"
                    >
                      ✦ {a.label}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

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

        {showHowItWorks && (
          <section
            className="border-b border-foreground bg-primary text-primary-foreground"
            aria-labelledby="how-title"
          >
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
        )}

        {shuffledPast.length === 0 ? (
          <section
            className={cn(pad, "scroll-mt-14 py-20 md:py-28 lg:scroll-mt-0")}
            id="past"
            aria-labelledby="past-title"
          >
            <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-6">
              <div className="flex flex-col items-start gap-5">
                <Tag>The archive</Tag>
                <h2 className={sectionTitle} id="past-title">
                  From the archive
                </h2>
              </div>
              <Link
                className="font-display text-sm uppercase underline decoration-primary decoration-2 underline-offset-8 transition-colors hover:text-primary"
                href="/archive"
              >
                See the full archive
              </Link>
            </Reveal>
            <Reveal>
              <p className="border border-foreground p-10 text-center text-muted-foreground">
                <b className="block font-display text-2xl text-foreground uppercase">No results yet.</b>Entries from
                past editions show up here once their results are published.
              </p>
            </Reveal>
          </section>
        ) : (
          <section className="scroll-mt-14 lg:scroll-mt-0" id="past" aria-label="From the archive">
            <PastReel initialEntries={shuffledPast} />
          </section>
        )}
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

function Hero({ edition: e, stage }: { edition: EditionWithPhase; stage: StageData }) {
  const live = e.phase === "submissions" || e.phase === "voting";
  const [field, countdownLabel] = COUNTDOWNS[e.phase] ?? [];
  const countdownTo = field ? (e[field] as Date | null) : null;

  return (
    <HeroFrame
      labelledBy="theme"
      posterUrl={e.posterUrl}
      aside={
        countdownTo && (
          <Reveal immediate delay={0.35} className="shrink-0 lg:pb-1">
            <Countdown to={countdownTo.toISOString()} label={`${countdownLabel} ${formatDate(countdownTo, true)}`} />
          </Reveal>
        )
      }
    >
      <div
        className={cn(
          pad,
          "relative flex flex-col justify-center gap-6 overflow-hidden border-foreground py-6 md:py-8 lg:border-r",
        )}
      >
        {e.posterUrl && (
          <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden lg:hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={e.posterUrl} alt="" className="size-full object-cover object-[50%_22%] opacity-65" />
            <div className="absolute inset-0 bg-gradient-to-t from-background/85 via-background/45 to-background/60" />
          </div>
        )}
        <div className="relative z-10 flex flex-col items-start gap-4">
          <Reveal immediate y={12} className="flex flex-wrap items-center gap-4">
            <Tag>Beatoff #{e.number}</Tag>
            <span
              data-live={live || undefined}
              className={cn(
                "inline-flex items-center gap-2 font-mono text-xs font-medium tracking-[0.25em] uppercase",
                live ? "text-pop" : "text-muted-foreground",
              )}
            >
              {live && <span className="size-2 animate-pulse bg-pop" />}
              {PHASE_LABEL[e.phase]}
            </span>
          </Reveal>
          <SplitHeading id="theme" text={e.theme} delay={0.15} className={heroTitle} />
          {e.description && (
            <Reveal immediate delay={0.3}>
              <p data-brief className="max-w-xl text-base text-muted-foreground md:text-lg">
                {e.description}
              </p>
            </Reveal>
          )}
        </div>

        <Reveal immediate delay={0.4} className="relative z-10 flex flex-wrap gap-3">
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
          {(e.phase === "voting" || e.phase === "tallying") && (
            <Link data-action className={ghostAction} href={`/editions/${e.slug}`}>
              Listen to the entries
            </Link>
          )}
          {(e.phase === "announced" || e.phase === "submissions" || e.phase === "review") && (
            <Link data-action className={ghostAction} href={`/editions/${e.slug}`}>
              Read the rules
            </Link>
          )}
          {e.phase === "results" && (
            <Link data-action className={ghostAction} href={`/editions/${e.slug}`}>
              View edition
            </Link>
          )}
        </Reveal>
      </div>

      <Reveal
        immediate
        delay={0.45}
        className={cn(pad, "flex flex-col justify-center border-foreground py-6 max-lg:border-t md:py-8")}
      >
        <HeroStageModule edition={e} stage={stage} />
      </Reveal>
    </HeroFrame>
  );
}

/** The stage-specific artifact rendered directly inside the hero's right column (Option A). */
function HeroStageModule({ edition: e, stage }: { edition: EditionWithPhase; stage: StageData }) {
  if (e.phase === "announced") {
    return (
      <section aria-label="Edition brief and rules" className="flex flex-col gap-5">
        <p className="font-mono text-xs tracking-[0.25em] text-pop uppercase">Theme drop · Rules & rubric</p>
        {e.rules && <p className="whitespace-pre-line text-sm text-foreground md:text-base">{e.rules}</p>}
        {stage.criteria.length > 0 && (
          <div className="flex flex-col gap-2.5">
            <p className="font-mono text-[0.7rem] tracking-[0.2em] text-primary uppercase">Judging rubric (0–5)</p>
            <ul className="flex flex-wrap gap-2">
              {stage.criteria.map((c) => (
                <li key={c.id} className="border border-foreground/40 px-3 py-1.5 font-display text-xs uppercase">
                  {c.name}
                </li>
              ))}
            </ul>
          </div>
        )}
        {!e.rules && stage.criteria.length === 0 && (
          <p className="font-mono text-xs text-muted-foreground">
            The theme is live. Organizers will post the rules and rubric ahead of submissions opening.
          </p>
        )}
      </section>
    );
  }

  if (e.phase === "submissions") {
    const count = stage.entries.length;
    return (
      <section aria-label="Submissions status" className="flex flex-col items-start gap-4">
        <p className="font-mono text-xs tracking-[0.25em] text-pop uppercase">The stage is open</p>
        <div className="flex items-baseline gap-4">
          <span className="text-outline font-display text-7xl leading-none text-pop md:text-8xl">
            {String(count).padStart(2, "0")}
          </span>
          <span className="font-mono text-xs tracking-[0.25em] text-pop uppercase">
            {count === 1 ? "Team in" : "Teams in"}
          </span>
        </div>
        <p className="font-mono text-xs text-muted-foreground md:text-sm">
          {count === 0
            ? "No teams have submitted yet."
            : `${count} ${count === 1 ? "team has" : "teams have"} submitted so far.`}{" "}
          Entries go public when submissions close.
        </p>
      </section>
    );
  }

  if (e.phase === "review") {
    const count = stage.entries.length;
    return (
      <section aria-label="Review status" className="flex flex-col items-start gap-4">
        <p className="font-mono text-xs tracking-[0.25em] text-primary uppercase">Backstage review</p>
        <div className="flex items-baseline gap-4">
          <span className="font-display text-7xl leading-none text-primary md:text-8xl">
            {String(count).padStart(2, "0")}
          </span>
          <span className="font-mono text-xs tracking-[0.2em] uppercase">
            {count === 1 ? "Entry in review" : "Entries in review"}
          </span>
        </div>
        <p className="max-w-md text-sm text-muted-foreground">
          Submissions are sealed while organizers check YouTube links and resolve team conflicts. Every track drops here
          as soon as voting opens.
        </p>
      </section>
    );
  }

  if (e.phase === "voting") {
    const featured = shuffleItems(stage.entries)[0];
    if (!featured) {
      return (
        <section aria-label="Featured track in voting" className="border border-foreground/40 p-6">
          <p className="font-mono text-xs text-muted-foreground uppercase">No active entries to score yet.</p>
        </section>
      );
    }
    return (
      <section aria-label="Featured track in voting" className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-xs tracking-[0.25em] text-pop uppercase">Now on the ballot</span>
          <span className="font-mono text-xs text-muted-foreground uppercase">
            {stage.entries.length} {stage.entries.length === 1 ? "track" : "tracks"}
          </span>
        </div>
        <div className="border border-foreground/40">
          <Video id={featured.youtubeId} title={featured.title} embeddable={featured.embeddable} />
        </div>
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <Link
              href={`/entries/${featured.id}`}
              data-transition-title={featured.title}
              data-transition-subtitle={featured.teamName}
              className="block truncate font-display text-lg uppercase no-underline transition-colors hover:text-primary"
            >
              {featured.title}
            </Link>
            <div className="mt-1 flex items-center gap-2">
              <AvatarStack team={featured.teamName} members={featured.members} />
              <span className="truncate font-mono text-xs text-muted-foreground">{featured.teamName}</span>
            </div>
          </div>
          <Link
            href={`/entries/${featured.id}`}
            data-transition-title={featured.title}
            data-transition-subtitle={featured.teamName}
            className="shrink-0 font-display text-xs uppercase underline decoration-primary decoration-2 underline-offset-4 transition-colors hover:text-primary"
          >
            Open →
          </Link>
        </div>
      </section>
    );
  }

  if (e.phase === "tallying") {
    const count = stage.entries.length;
    return (
      <section aria-label="Tallying status" className="flex flex-col items-start gap-4">
        <p className="font-mono text-xs tracking-[0.25em] text-primary uppercase">Ballots locked</p>
        <div className="flex items-baseline gap-4">
          <span className="text-outline font-display text-7xl leading-none text-foreground md:text-8xl">
            {String(count).padStart(2, "0")}
          </span>
          <span className="font-mono text-xs tracking-[0.2em] uppercase">
            {count === 1 ? "Entry in the running" : "Entries in the running"}
          </span>
        </div>
        <p className="max-w-md font-mono text-xs text-muted-foreground md:text-sm">
          Voting is closed. The organizers are getting the results ready.
        </p>
      </section>
    );
  }

  // Results phase: highlight the #1 winner's playable video directly inside the hero.
  const winner = stage.ranked.find((r) => r.placement === 1);
  if (!winner) {
    return (
      <section aria-label="Winning entry" className="border border-foreground/40 p-6">
        <p className="font-mono text-xs text-muted-foreground uppercase">
          Results are live on the edition results page.
        </p>
      </section>
    );
  }

  return (
    <section aria-label="Winning entry" className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <span className="bg-pop px-2.5 py-1 font-display text-xs text-pop-foreground uppercase">#1 Winner</span>
        {winner.overall !== null && (
          <span className="font-mono text-xs tracking-widest text-primary uppercase">
            Overall {winner.overall.toFixed(2)} / 5
          </span>
        )}
      </div>
      <div className="border border-foreground/40">
        <Video id={winner.youtubeId} title={winner.title} embeddable={winner.embeddable} />
      </div>
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <Link
            href={`/entries/${winner.id}`}
            data-transition-title={winner.title}
            data-transition-subtitle={winner.teamName}
            className="block truncate font-display text-xl uppercase no-underline transition-colors hover:text-primary"
          >
            {winner.title}
          </Link>
          <div className="mt-1 flex items-center gap-2">
            <AvatarStack team={winner.teamName} members={winner.members} />
            <span className="truncate font-mono text-xs text-muted-foreground">{winner.teamName}</span>
          </div>
        </div>
        <Link
          href={`/entries/${winner.id}`}
          data-transition-title={winner.title}
          data-transition-subtitle={winner.teamName}
          className="shrink-0 font-display text-xs uppercase underline decoration-primary decoration-2 underline-offset-4 transition-colors hover:text-primary"
        >
          Open →
        </Link>
      </div>
    </section>
  );
}

function EntryShowcaseCard({ entry }: { entry: EntryWithTeam }) {
  return (
    <article className="flex flex-col gap-4 border border-foreground p-4">
      <div className="border border-foreground/30">
        <Video id={entry.youtubeId} title={entry.title} embeddable={entry.embeddable} />
      </div>
      <div className="flex flex-col gap-2">
        <Link
          href={`/entries/${entry.id}`}
          data-transition-title={entry.title}
          data-transition-subtitle={entry.teamName}
          className="font-display text-xl leading-tight uppercase no-underline transition-colors hover:text-primary"
        >
          {entry.title}
        </Link>
        <div className="flex items-center gap-3">
          <AvatarStack team={entry.teamName} members={entry.members} />
          <span className="font-mono text-xs text-muted-foreground">{entry.teamName}</span>
        </div>
      </div>
    </article>
  );
}

function NoEdition() {
  return (
    <HeroFrame>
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
 * The first screen, laid out like a gig flyer: the name set bold at the top alongside the active
 * countdown (or spanning full width when there is none), then the edition's details paired with
 * the active stage's signature artifact.
 */
function HeroFrame({
  children,
  aside,
  labelledBy,
  posterUrl,
}: {
  children: React.ReactNode;
  aside?: React.ReactNode;
  labelledBy?: string;
  posterUrl?: string | null;
}) {
  return (
    <section
      className="flex min-h-[calc(100svh-3.5rem)] flex-col border-b border-foreground lg:min-h-svh"
      aria-labelledby={labelledBy}
    >
      {/* Top logo band sits right at the top without excess dead space; bottom grid fills the rest of 100svh. */}
      <div
        className={cn(
          pad,
          "relative flex flex-col justify-between gap-6 overflow-hidden py-5 md:py-7 lg:flex-row lg:items-end lg:justify-between",
        )}
      >
        {posterUrl && (
          <div
            aria-hidden
            className="pointer-events-none absolute hidden overflow-hidden lg:inset-y-0 lg:right-0 lg:left-auto lg:block lg:w-[58%]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={posterUrl} alt="" className="size-full object-cover object-[28%_22%] opacity-85" />
            <div className="absolute inset-0 bg-gradient-to-r from-background via-background/30 via-22% to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-background/45 via-transparent to-background/10" />
          </div>
        )}
        <div
          data-home-hero-logo=""
          className={cn(
            "relative z-10 flex flex-col font-display",
            "[--col:calc(100vw-2rem)] md:[--col:calc(100vw-5rem)] lg:[--col:calc(100vw-var(--sidebar-width)-5rem)]",
            aside
              ? "text-[min(calc(var(--col)/5.2),17svh)] leading-[0.83]"
              : "text-[min(calc(var(--col)/4.0),18svh)] leading-[0.83]",
          )}
        >
          <RevealLetters text="BEAT" delay={0.05} />
          <div className="flex items-end gap-3 sm:gap-6">
            <RevealLetters text="OFF" delay={0.25} className="text-primary" />
            <ScriptWrite
              lines={["make some", "noise!"]}
              delay={0.65}
              className="mb-[0.12em] shrink-0 -rotate-6 font-script text-[0.13em] leading-none text-pop sm:text-[0.16em]"
            />
          </div>
        </div>
        {aside && <div className="relative z-10">{aside}</div>}
      </div>

      <div className="grid flex-1 border-t border-foreground lg:grid-cols-[1.15fr_1fr]">{children}</div>
    </section>
  );
}
