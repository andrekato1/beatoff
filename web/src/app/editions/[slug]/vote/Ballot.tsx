"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import { AvatarStack } from "@/components/Avatar";
import { Video } from "@/components/Video";
import { saveComment, saveScore, submitBallot } from "./actions";

type BallotEntry = {
  id: string;
  title: string;
  teamName: string;
  description: string;
  youtubeId: string;
  embeddable: boolean;
  members: { displayName: string; discordId: string | null; avatar: string | null; userId: string | null }[];
};
type Criterion = { id: string; name: string; description: string };

/** The voter's ballot: scores and comments save as they change, then the ballot is submitted. */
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
  criteria: Criterion[];
  initialScores: Record<string, number>;
  initialComments: Record<string, { body: string; anonymous: boolean }>;
  initiallySubmitted: boolean;
}) {
  const [scores, setScores] = useState(initialScores);
  const [comments, setComments] = useState(initialComments);
  const [submitted, setSubmitted] = useState(initiallySubmitted);
  const [status, setStatus] = useState<string>(
    initiallySubmitted ? "Your ballot is in." : "Your scores save as you go.",
  );
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  const total = entries.length * criteria.length;
  const done = useMemo(
    () => entries.reduce((n, e) => n + criteria.filter((c) => scores[`${e.id}|${c.id}`] !== undefined).length, 0),
    [scores, entries, criteria],
  );
  const complete = done === total;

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
    <>
      <div className="ballot-progress">
        <span>
          <b>
            {done} of {total}
          </b>{" "}
          scores given{" "}
          <span className="save-state" role="status" aria-live="polite">
            {error ? "" : status}
          </span>
        </span>
        {!submitted && (
          <button className="btn btn-primary btn-small" type="button" disabled={!complete || pending} onClick={submit}>
            {complete ? "Submit ballot" : "Score everything to submit"}
          </button>
        )}
        {submitted && <span className="tag tag-ok">Ballot submitted</span>}
      </div>
      {error && (
        <p className="notice notice-error" role="alert" style={{ marginTop: 16 }}>
          {error}
        </p>
      )}

      {entries.map((e) => (
        <article className="ballot-entry" key={e.id} aria-labelledby={`e-${e.id}`}>
          <div>
            <Video id={e.youtubeId} title={e.title} embeddable={e.embeddable} />
            <h2 id={`e-${e.id}`} style={{ marginTop: 14 }}>
              {e.title}
            </h2>
            <div className="row" style={{ marginTop: 6 }}>
              <AvatarStack team={e.teamName} members={e.members} />
              <span className="muted small">{e.teamName}</span>
            </div>
            {e.description && (
              <p className="prose small" style={{ marginTop: 12 }}>
                {e.description}
              </p>
            )}
          </div>
          <div>
            {criteria.map((c) => (
              <fieldset className="criterion" key={c.id}>
                <legend>
                  {c.name}
                  {c.description && <span className="desc">{c.description}</span>}
                </legend>
                <div className="scale">
                  {[0, 1, 2, 3, 4, 5].map((v) => (
                    <label key={v}>
                      <input
                        type="radio"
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
            <div className="field">
              <label htmlFor={`c-${e.id}`}>Comment for the team (optional)</label>
              <textarea
                className="textarea"
                id={`c-${e.id}`}
                maxLength={1000}
                value={comments[e.id]?.body ?? ""}
                onChange={(ev) =>
                  editComment(e.id, { body: ev.target.value, anonymous: comments[e.id]?.anonymous ?? true })
                }
                placeholder="What landed for you?"
              />
              <label className="check" style={{ justifySelf: "start" }}>
                <input
                  type="checkbox"
                  checked={!(comments[e.id]?.anonymous ?? true)}
                  onChange={(ev) =>
                    editComment(e.id, { body: comments[e.id]?.body ?? "", anonymous: !ev.target.checked })
                  }
                />
                Show my name on this comment
              </label>
              <p className="hint">
                Comments are anonymous by default and go public on the results page. Scores are never shown
                individually.
              </p>
            </div>
          </div>
        </article>
      ))}

      {!submitted && (
        <div className="spread" style={{ padding: "28px 0" }}>
          <span className="muted small">{complete ? "Everything’s scored." : `${total - done} scores to go.`}</span>
          <button className="btn btn-primary" type="button" disabled={!complete || pending} onClick={submit}>
            Submit ballot
          </button>
        </div>
      )}
    </>
  );
}
