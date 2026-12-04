"use client";

import { ArrowLeft01Icon, ArrowRight01Icon, Cancel01Icon, Menu01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { AvatarStack } from "@/components/Avatar";
import { Video } from "@/components/Video";
import { formatWeight, hasCustomWeights } from "@/lib/results";
import { cn } from "@/lib/utils";
import { thumbnailUrl } from "@/lib/youtube";
import { saveComment, saveScore, submitBallot } from "@/app/editions/[slug]/vote/actions";
import type { BallotCriterion, BallotEntry } from "@/app/editions/[slug]/vote/Ballot";

/**
 * Dedicated full-screen feed-style voting session (`/editions/[slug]/vote/session`):
 * one entry at a time with Previous/Next stepping, a left entry-switcher drawer (holding
 * the full list and score progress), live autosave, and ballot submission with zero clutter.
 */
export function VotingSession({
  slug,
  editionLabel,
  entries,
  criteria,
  initialScores,
  initialComments,
  initiallySubmitted,
  initialEntryId,
}: {
  slug: string;
  editionLabel: string;
  entries: BallotEntry[];
  criteria: BallotCriterion[];
  initialScores: Record<string, number>;
  initialComments: Record<string, { body: string; anonymous: boolean }>;
  initiallySubmitted: boolean;
  initialEntryId?: string;
}) {
  const [scores, setScores] = useState(initialScores);
  const [comments, setComments] = useState(initialComments);
  const [submitted, setSubmitted] = useState(initiallySubmitted);
  const [status, setStatus] = useState<string>(
    initiallySubmitted ? "Your ballot is in." : "Your scores save as you go.",
  );
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [pickerOpen, setPickerOpen] = useState(false);
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  const entryCounts = useMemo(
    () => entries.map((e) => criteria.filter((c) => scores[`${e.id}|${c.id}`] !== undefined).length),
    [scores, entries, criteria],
  );
  const total = entries.length * criteria.length;
  const done = useMemo(() => entryCounts.reduce((sum, n) => sum + n, 0), [entryCounts]);
  const complete = done === total;
  const firstUnscoredIndex = useMemo(() => entryCounts.findIndex((n) => n < criteria.length), [entryCounts, criteria]);

  const [active, setActive] = useState(() => {
    if (initialEntryId) {
      const idx = entries.findIndex((e) => e.id === initialEntryId);
      if (idx >= 0) return idx;
    }
    const firstUnscored = entries.findIndex(
      (e) => criteria.filter((c) => initialScores[`${e.id}|${c.id}`] !== undefined).length < criteria.length,
    );
    return firstUnscored >= 0 ? firstUnscored : 0;
  });

  const activeEntry = entries[active];
  const pct = Math.round((done / total) * 100);

  const jumpTo = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(index, entries.length - 1));
      setActive(clamped);
      setPickerOpen(false);
    },
    [entries.length],
  );

  // Lock page scroll on this dedicated full-screen route and let Escape close the entry drawer.
  useEffect(() => {
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPickerOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  function report(res: { ok: boolean; error?: string }, okText: string) {
    if (res.ok) {
      setError(null);
      setStatus(okText);
    } else {
      setError(res.error ?? "Couldn’t save. Check your connection and try again.");
    }
  }

  function pickScore(entryId: string, criterionId: string, value: number) {
    setScores((s) => ({ ...s, [`${entryId}|${criterionId}`]: value }));
    setStatus("Saving…");
    startTransition(async () => {
      report(
        await saveScore(slug, entryId, criterionId, value),
        submitted ? "Saved. Your ballot is updated." : "Saved.",
      );
    });
  }

  function editComment(entryId: string, next: { body: string; anonymous: boolean }) {
    setComments((c) => ({ ...c, [entryId]: next }));
    clearTimeout(timers.current[entryId]);
    setStatus("Saving…");
    timers.current[entryId] = setTimeout(() => {
      startTransition(async () => {
        report(await saveComment(slug, entryId, next.body, next.anonymous), "Comment saved.");
      });
    }, 700);
  }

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

  return (
    <main
      aria-label="Full-screen voting session"
      className="fixed inset-0 z-50 flex h-svh w-screen flex-col overflow-hidden overscroll-contain bg-background"
    >
      {/* Minimal top bar: entry drawer trigger on the left, submit & exit on the right, thin progress bar below. */}
      <header className="relative z-30 flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-foreground bg-background px-4 py-3 md:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={() => setPickerOpen((open) => !open)}
            aria-expanded={pickerOpen}
            aria-label="All entries shortcut"
            className={cn(
              "inline-flex h-9 cursor-pointer items-center gap-2 border px-3 font-mono text-xs tracking-wider uppercase transition-colors",
              pickerOpen
                ? "border-primary bg-primary text-primary-foreground"
                : "border-foreground text-foreground hover:bg-foreground hover:text-background",
            )}
          >
            <HugeiconsIcon icon={Menu01Icon} size={15} strokeWidth={2} aria-hidden="true" />
            <span>
              {active + 1} / {entries.length}
            </span>
            <span className="hidden max-w-52 truncate sm:inline">· {activeEntry.title}</span>
          </button>
          <span className="hidden font-mono text-[0.7rem] tracking-[0.2em] text-muted-foreground uppercase lg:inline">
            {editionLabel}
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {!submitted ? (
            <button
              className="inline-flex h-9 cursor-pointer items-center bg-primary px-3.5 font-display text-xs text-primary-foreground uppercase transition-colors hover:bg-foreground hover:text-background disabled:cursor-not-allowed disabled:opacity-40"
              type="button"
              disabled={!complete || pending}
              onClick={submit}
            >
              {complete ? "Submit ballot" : "Score everything to submit"}
            </button>
          ) : (
            <span className="bg-pop px-2.5 py-1 font-display text-xs text-pop-foreground uppercase">
              Ballot submitted
            </span>
          )}

          <Link
            href={`/editions/${slug}/vote`}
            aria-label="Back to ballot summary"
            className="inline-flex h-9 items-center gap-1.5 border border-foreground px-3 font-mono text-xs tracking-wider text-foreground uppercase no-underline transition-colors hover:bg-foreground hover:text-background"
          >
            <HugeiconsIcon icon={Cancel01Icon} size={14} strokeWidth={2} aria-hidden="true" />
            <span>Exit</span>
          </Link>
        </div>

        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 bg-foreground/15">
          <div className="h-full bg-primary transition-[width] duration-300" style={{ width: `${pct}%` }} />
        </div>
      </header>

      {error && (
        <p
          className="relative z-30 m-0 border-b border-destructive bg-destructive/15 px-4 py-2 font-mono text-xs text-foreground md:px-6"
          role="alert"
        >
          {error}
        </p>
      )}

      {/* Left entries drawer: single source of truth for overall score progress and jumping to any entry. */}
      {pickerOpen && (
        <div className="absolute inset-x-0 top-14 bottom-0 z-40 flex bg-background/80 backdrop-blur-xs">
          <nav
            aria-label="Choose an entry to score"
            className="flex h-full w-full max-w-md flex-col border-r border-foreground bg-background"
          >
            <div className="flex items-start justify-between gap-3 border-b border-foreground px-4 py-3.5">
              <div className="flex flex-col gap-1">
                <p className="font-display text-sm uppercase">Jump to entry</p>
                <p className="ballot-progress m-0! border-0! p-0! font-mono text-xs text-muted-foreground">
                  <b className="text-foreground">
                    {done} of {total}
                  </b>{" "}
                  scores given
                </p>
                <p className="font-mono text-[0.7rem] text-foreground/75">{error ? "" : status}</p>
              </div>
              <div className="flex items-center gap-2">
                {firstUnscoredIndex >= 0 && (
                  <button
                    type="button"
                    onClick={() => jumpTo(firstUnscoredIndex)}
                    className="cursor-pointer border border-pop px-2.5 py-1 font-mono text-[0.65rem] tracking-wider text-pop uppercase transition-colors hover:bg-pop hover:text-pop-foreground"
                  >
                    Next unscored
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setPickerOpen(false)}
                  aria-label="Close entry list"
                  className="inline-flex size-8 cursor-pointer items-center justify-center border border-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
                >
                  <HugeiconsIcon icon={Cancel01Icon} size={15} strokeWidth={2} aria-hidden="true" />
                </button>
              </div>
            </div>
            <ol className="no-scrollbar flex-1 divide-y divide-foreground/20 overflow-y-auto">
              {entries.map((entryItem, i) => {
                const scoredCount = entryCounts[i];
                const entryDone = scoredCount === criteria.length;
                const isCurrent = i === active;
                return (
                  <li key={entryItem.id}>
                    <button
                      type="button"
                      onClick={() => jumpTo(i)}
                      aria-current={isCurrent ? "true" : undefined}
                      className={cn(
                        "flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors",
                        isCurrent
                          ? "bg-primary text-primary-foreground"
                          : "bg-background text-foreground hover:bg-foreground/10",
                      )}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="font-mono text-xs opacity-75">{String(i + 1).padStart(2, "0")}</span>
                        <div className="min-w-0">
                          <p className="truncate font-display text-sm uppercase">{entryItem.title}</p>
                          <p
                            className={cn(
                              "truncate font-mono text-xs",
                              isCurrent ? "text-primary-foreground/80" : "text-muted-foreground",
                            )}
                          >
                            {entryItem.teamName}
                          </p>
                        </div>
                      </div>
                      <span
                        className={cn(
                          "shrink-0 px-2 py-0.5 font-mono text-[0.65rem] tracking-wider uppercase",
                          entryDone
                            ? isCurrent
                              ? "bg-background text-foreground"
                              : "bg-pop text-pop-foreground"
                            : isCurrent
                              ? "border border-primary-foreground/50 text-primary-foreground"
                              : "border border-foreground/30 text-muted-foreground",
                        )}
                      >
                        {entryDone ? "Done" : `${scoredCount}/${criteria.length}`}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </nav>
          <button
            type="button"
            aria-label="Dismiss entry list"
            onClick={() => setPickerOpen(false)}
            className="hidden flex-1 cursor-default sm:block"
          />
        </div>
      )}

      {/* Full-width feed slide track (no redundant right navigation rail). */}
      <div className="relative min-h-0 flex-1 overflow-hidden">
        <div
          className="flex h-full flex-col transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
          style={{ transform: `translateY(-${active * 100}%)` }}
        >
          {entries.map((e, i) => {
            const isActive = i === active;
            const entryDoneCount = entryCounts[i];
            const entryComplete = entryDoneCount === criteria.length;
            return (
              <article
                key={e.id}
                aria-labelledby={`e-${e.id}`}
                className="no-scrollbar relative grid h-full min-h-0 shrink-0 grid-rows-[auto_minmax(0,1fr)] overflow-y-auto lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:grid-rows-1 lg:overflow-hidden"
              >
                {/* Cinematic ambient glow derived from the entry's YouTube thumbnail. */}
                <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={thumbnailUrl(e.youtubeId)}
                    alt=""
                    loading="lazy"
                    className="absolute -inset-16 size-[calc(100%+8rem)] scale-125 object-cover opacity-40 blur-[80px] saturate-200"
                  />
                  <div className="absolute inset-0 bg-background/65" />
                </div>

                {/* Left column: entry badge, 16:9 video stage, track title, team and description. */}
                <div className="no-scrollbar relative z-10 flex min-h-0 flex-col justify-between gap-4 p-4 md:p-8 lg:overflow-y-auto">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="bg-primary px-2.5 py-1 font-display text-xs text-primary-foreground uppercase">
                      Entry {String(i + 1).padStart(2, "0")} of {String(entries.length).padStart(2, "0")}
                    </span>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 px-2.5 py-1 font-mono text-xs tracking-wider uppercase",
                        entryComplete
                          ? "bg-pop font-semibold text-pop-foreground"
                          : "border border-foreground/40 bg-background/70 text-foreground/85",
                      )}
                    >
                      {entryComplete && <HugeiconsIcon icon={Tick02Icon} size={13} strokeWidth={2.5} aria-hidden />}
                      {entryComplete ? "Entry scored" : `${entryDoneCount} of ${criteria.length} criteria`}
                    </span>
                  </div>

                  <div className="flex flex-1 items-center justify-center py-1">
                    <div className="w-full max-w-4xl border border-foreground/50 bg-background shadow-2xl [&_.video-frame]:rounded-none!">
                      <Video
                        key={isActive ? `${e.id}-active` : `${e.id}-idle`}
                        id={e.youtubeId}
                        title={e.title}
                        embeddable={e.embeddable}
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 border-t border-foreground/30 pt-3">
                    <h1 id={`e-${e.id}`} className="font-display text-2xl leading-tight uppercase md:text-3xl">
                      {e.title}
                    </h1>
                    <div className="flex flex-wrap items-center gap-3">
                      <AvatarStack team={e.teamName} members={e.members} />
                      <span className="font-mono text-xs text-foreground/85">{e.teamName}</span>
                    </div>
                    {e.description && (
                      <p className="prose small mt-1 max-w-2xl text-sm text-foreground/80">{e.description}</p>
                    )}
                  </div>
                </div>

                {/* Right column: scoring rubric (0-5) + optional comment + Previous/Next controls. */}
                <div className="no-scrollbar relative z-10 flex min-h-0 flex-col justify-between gap-6 border-t border-foreground/40 bg-background/88 p-4 backdrop-blur-xs md:p-6 lg:overflow-y-auto lg:border-t-0 lg:border-l">
                  <div className="flex flex-col gap-5">
                    {criteria.map((c) => (
                      <fieldset className="m-0 border-0 p-0" key={c.id}>
                        <legend className="mb-2.5 flex w-full flex-col gap-0.5 p-0">
                          <span className="flex items-center gap-2 font-display text-sm tracking-wide uppercase">
                            <span>{c.name}</span>
                            {hasCustomWeights(criteria) && (
                              <span className="border border-foreground/40 px-1.5 py-0.5 font-mono text-[0.65rem] font-normal text-foreground/85">
                                {formatWeight(c.weight)}
                              </span>
                            )}
                          </span>
                          {c.description && (
                            <span className="font-sans text-xs text-muted-foreground">{c.description}</span>
                          )}
                        </legend>
                        <div className="grid grid-cols-6 gap-1.5">
                          {[0, 1, 2, 3, 4, 5].map((v) => (
                            <label
                              key={v}
                              className="relative flex h-12 cursor-pointer items-center justify-center border border-foreground/40 bg-background font-display text-lg transition-colors hover:border-foreground hover:bg-foreground/10 has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
                            >
                              <input
                                type="radio"
                                className="sr-only"
                                name={`${e.id}|${c.id}`}
                                value={v}
                                checked={scores[`${e.id}|${c.id}`] === v}
                                onChange={() => pickScore(e.id, c.id, v)}
                              />
                              {v}
                            </label>
                          ))}
                        </div>
                      </fieldset>
                    ))}

                    <div className="flex flex-col gap-2 border-t border-foreground/20 pt-4">
                      <label
                        htmlFor={`c-${e.id}`}
                        className="font-mono text-xs tracking-wider text-foreground uppercase"
                      >
                        Comment for the team (optional)
                      </label>
                      <textarea
                        className="min-h-24 w-full resize-y border border-foreground/40 bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                        id={`c-${e.id}`}
                        maxLength={1000}
                        value={comments[e.id]?.body ?? ""}
                        onChange={(ev) =>
                          editComment(e.id, {
                            body: ev.target.value,
                            anonymous: comments[e.id]?.anonymous ?? true,
                          })
                        }
                        placeholder="What landed for you?"
                      />
                      <label className="inline-flex w-fit cursor-pointer items-center gap-2 text-xs text-foreground">
                        <input
                          type="checkbox"
                          className="size-4 accent-primary"
                          checked={!(comments[e.id]?.anonymous ?? true)}
                          onChange={(ev) =>
                            editComment(e.id, {
                              body: comments[e.id]?.body ?? "",
                              anonymous: !ev.target.checked,
                            })
                          }
                        />
                        Show my name on this comment
                      </label>
                      <p className="font-mono text-[0.68rem] leading-relaxed text-muted-foreground">
                        Comments are anonymous by default and go public on the results page. Scores are never shown
                        individually.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-foreground/25 pt-4">
                    <button
                      type="button"
                      disabled={i === 0}
                      onClick={() => jumpTo(i - 1)}
                      className="inline-flex h-10 cursor-pointer items-center gap-1.5 border border-foreground px-3.5 font-mono text-xs tracking-wider uppercase transition-colors hover:bg-foreground hover:text-background disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      <HugeiconsIcon icon={ArrowLeft01Icon} size={15} strokeWidth={2} aria-hidden="true" />
                      Previous
                    </button>

                    {isActive && (
                      <span
                        className="save-state font-mono text-[0.7rem] text-muted-foreground"
                        role="status"
                        aria-live="polite"
                      >
                        {error ? "" : status}
                      </span>
                    )}

                    {i < entries.length - 1 ? (
                      <button
                        type="button"
                        onClick={() => jumpTo(i + 1)}
                        className="inline-flex h-10 cursor-pointer items-center gap-1.5 bg-foreground px-4 font-display text-xs text-background uppercase transition-colors hover:bg-primary hover:text-primary-foreground"
                      >
                        Next
                        <HugeiconsIcon icon={ArrowRight01Icon} size={15} strokeWidth={2} aria-hidden="true" />
                      </button>
                    ) : (
                      !submitted && (
                        <button
                          type="button"
                          disabled={!complete || pending}
                          onClick={submit}
                          className="inline-flex h-10 cursor-pointer items-center bg-primary px-5 font-display text-xs text-primary-foreground uppercase transition-colors hover:bg-foreground hover:text-background disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          Submit ballot
                        </button>
                      )
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </main>
  );
}
