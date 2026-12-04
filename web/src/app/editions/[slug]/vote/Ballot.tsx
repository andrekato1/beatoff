"use client";

import { Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { AvatarStack } from "@/components/Avatar";
import { cn } from "@/lib/utils";
import { submitBallot } from "./actions";

export type BallotEntry = {
  id: string;
  title: string;
  teamName: string;
  description: string;
  youtubeId: string;
  embeddable: boolean;
  members: { displayName: string; discordId: string | null; avatar: string | null; userId: string | null }[];
};

export type BallotCriterion = { id: string; name: string; description: string; weight: number };

/**
 * Ballot summary view on `/editions/[slug]/vote`: shows overall progress, each entry's saved scores
 * and comment preview, direct links into the dedicated full-screen voting session, and ballot submit.
 */
export function Ballot({
  slug,
  entries,
  criteria,
  initialScores,
  initialComments,
  initiallySubmitted,
}: {
  slug: string;
  entries: BallotEntry[];
  criteria: BallotCriterion[];
  initialScores: Record<string, number>;
  initialComments: Record<string, { body: string; anonymous: boolean }>;
  initiallySubmitted: boolean;
}) {
  const [submitted, setSubmitted] = useState(initiallySubmitted);
  const [status, setStatus] = useState<string>(
    initiallySubmitted ? "Your ballot is in." : "Your scores save as you go.",
  );
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const total = entries.length * criteria.length;
  const entryCounts = useMemo(
    () => entries.map((e) => criteria.filter((c) => initialScores[`${e.id}|${c.id}`] !== undefined).length),
    [initialScores, entries, criteria],
  );
  const done = useMemo(() => entryCounts.reduce((sum, n) => sum + n, 0), [entryCounts]);
  const scoredEntries = useMemo(() => entryCounts.filter((n) => n === criteria.length).length, [entryCounts, criteria]);
  const complete = done === total;

  function submit() {
    startTransition(async () => {
      const res = await submitBallot(slug);
      if (res.ok) {
        setSubmitted(true);
        setError(null);
        setStatus("Your ballot is in. You can change it until voting closes.");
      } else setError(res.error);
    });
  }

  const startLabel = submitted ? "Review ballot →" : done > 0 ? "Continue voting →" : "Start voting →";
  const pct = Math.round((done / total) * 100);
  const sessionHref = `/editions/${slug}/vote/session`;

  return (
    <div className="flex flex-col">
      {/* Launch & progress bar */}
      <div className="ballot-progress relative m-0! flex flex-wrap items-center justify-between gap-4 border-b border-foreground bg-background px-4 py-5 md:px-10">
        <div className="flex flex-wrap items-center gap-4">
          <Link
            href={sessionHref}
            className="inline-flex h-12 items-center bg-primary px-6 font-display text-sm text-primary-foreground uppercase no-underline transition-colors hover:bg-foreground hover:text-background"
          >
            {startLabel}
          </Link>
          <div className="flex flex-col gap-0.5 font-mono text-xs text-muted-foreground">
            <span>
              <b className="text-foreground">
                {done} of {total}
              </b>{" "}
              scores given · {scoredEntries} of {entries.length} entries scored
            </span>
            <span className="save-state text-foreground/80" role="status" aria-live="polite">
              {error ? "" : status}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {!submitted ? (
            <button
              className="inline-flex h-11 cursor-pointer items-center border border-foreground px-4 font-display text-xs text-foreground uppercase transition-colors hover:bg-foreground hover:text-background disabled:cursor-not-allowed disabled:opacity-40"
              type="button"
              disabled={!complete || pending}
              onClick={submit}
            >
              {complete ? "Submit ballot" : "Score everything to submit"}
            </button>
          ) : (
            <span className="bg-pop px-3 py-1.5 font-display text-xs text-pop-foreground uppercase">
              Ballot submitted
            </span>
          )}
        </div>

        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 bg-foreground/15">
          <div className="h-full bg-primary transition-[width] duration-300" style={{ width: `${pct}%` }} />
        </div>
      </div>

      {error && (
        <p
          className="m-0 border-b border-destructive bg-destructive/15 px-4 py-3 font-mono text-xs text-foreground md:px-10"
          role="alert"
        >
          {error}
        </p>
      )}

      {/* Voting summary below the Start voting button */}
      <section aria-label="Voting summary" className="flex flex-col gap-6 px-4 py-8 md:px-10 md:py-10">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="font-display text-2xl uppercase md:text-3xl">Ballot summary</h2>
          <span className="font-mono text-xs tracking-wider text-muted-foreground uppercase">
            {complete ? "Everything’s scored." : `${total - done} scores to go.`}
          </span>
        </div>

        <div className="divide-y divide-foreground/25 border border-foreground">
          {entries.map((entryItem, i) => {
            const count = entryCounts[i];
            const entryComplete = count === criteria.length;
            const savedComment = initialComments[entryItem.id]?.body.trim();
            return (
              <article
                key={entryItem.id}
                aria-labelledby={`summary-${entryItem.id}`}
                className="flex flex-col justify-between gap-4 bg-background p-4 transition-colors hover:bg-foreground/5 md:flex-row md:items-center md:p-5"
              >
                <div className="flex min-w-0 items-start gap-4">
                  <span className="shrink-0 font-display text-xl leading-none text-primary">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="flex min-w-0 flex-col gap-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 id={`summary-${entryItem.id}`} className="font-display text-lg leading-tight uppercase">
                        {entryItem.title}
                      </h3>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 px-2 py-0.5 font-mono text-[0.65rem] tracking-wider uppercase",
                          entryComplete
                            ? "bg-pop font-semibold text-pop-foreground"
                            : "border border-foreground/30 text-muted-foreground",
                        )}
                      >
                        {entryComplete && <HugeiconsIcon icon={Tick02Icon} size={11} strokeWidth={2.5} aria-hidden />}
                        {entryComplete ? "Scored" : `${count}/${criteria.length}`}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <AvatarStack team={entryItem.teamName} members={entryItem.members} />
                      <span className="font-mono text-xs text-muted-foreground">{entryItem.teamName}</span>
                    </div>
                    {savedComment && (
                      <p className="mt-1 line-clamp-1 font-sans text-xs text-foreground/75 italic">“{savedComment}”</p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 md:justify-end">
                  <dl className="flex flex-wrap gap-1.5">
                    {criteria.map((c) => {
                      const val = initialScores[`${entryItem.id}|${c.id}`];
                      return (
                        <div
                          key={c.id}
                          className={cn(
                            "flex items-center gap-1.5 border px-2 py-1 font-mono text-[0.7rem]",
                            val !== undefined
                              ? "border-primary/70 bg-primary/10 text-foreground"
                              : "border-foreground/20 text-muted-foreground",
                          )}
                        >
                          <dt className="truncate">{c.name}</dt>
                          <dd className="m-0 font-semibold">{val !== undefined ? val : "—"}</dd>
                        </div>
                      );
                    })}
                  </dl>
                  <Link
                    href={`${sessionHref}?entry=${encodeURIComponent(entryItem.id)}`}
                    aria-label={`Jump to ${entryItem.title}`}
                    className="inline-flex h-9 shrink-0 items-center border border-foreground px-3.5 font-mono text-xs tracking-wider text-foreground uppercase no-underline transition-colors hover:bg-primary hover:text-primary-foreground"
                  >
                    {entryComplete ? "Edit →" : "Score →"}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>

        {!submitted && (
          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <span className="font-mono text-xs text-muted-foreground">
              {complete ? "All entries scored. Ready to submit." : "Score every entry on every criterion to submit."}
            </span>
            <button
              className="inline-flex h-12 cursor-pointer items-center bg-primary px-6 font-display text-sm text-primary-foreground uppercase transition-colors hover:bg-foreground hover:text-background disabled:cursor-not-allowed disabled:opacity-40"
              type="button"
              disabled={!complete || pending}
              onClick={submit}
            >
              Submit ballot
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
