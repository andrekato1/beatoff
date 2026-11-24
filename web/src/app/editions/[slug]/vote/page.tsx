import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { getBallot, loadVotingContext, votingBlocker } from "@/lib/voting";
import { Ballot } from "./Ballot";

export const metadata = { title: "Vote" };

export default async function VotePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const user = await requireUser(`/editions/${slug}/vote`);
  const ctx = await loadVotingContext(slug, user);
  if (!ctx || ctx.edition.phase === "draft") notFound();
  const { edition, criteria, scorable, ownIds } = ctx;
  const blocker = votingBlocker(user, edition.phase);

  const head = (
    <>
      <p className="hero-edition">
        <Link href={`/editions/${slug}`}>Beatoff #{edition.number}</Link>
      </p>
      <h1 className="page-title">Vote: {edition.theme}</h1>
    </>
  );

  if (blocker) {
    return (
      <main className="page wrap page-narrow">
        {head}
        <p className="page-lede">{blocker}</p>
        {edition.phase === "review" && (
          <p className="muted">Voting opens on {formatDate(edition.votingOpenAt, true)}.</p>
        )}
      </main>
    );
  }

  const { ballot, scores, comments } = await getBallot(edition.id, user.id);

  return (
    <main className="page wrap">
      {head}
      <p className="page-lede">
        Score every entry from 0 to 5 on each criterion. Your ballot counts once everything is scored and you submit
        it, and you can change it until voting closes on {formatDate(edition.votingCloseAt, true)}.
        {ownIds.size > 0 && " Your own team’s entry is left out."}
      </p>

      {scorable.length === 0 || criteria.length === 0 ? (
        <p className="empty">
          <b>Nothing to score yet.</b>
          {criteria.length === 0 ? "The organizers haven’t set the rubric." : "There are no other entries to score."}
        </p>
      ) : (
        <Ballot
          slug={slug}
          entries={scorable.map((e) => ({
            id: e.id,
            title: e.title,
            teamName: e.teamName,
            description: e.description,
            youtubeId: e.youtubeId,
            embeddable: e.embeddable,
            members: e.members.map((m) => ({
              displayName: m.displayName,
              discordId: m.discordId,
              avatar: m.avatar,
              userId: m.userId,
            })),
          }))}
          criteria={criteria.map((c) => ({ id: c.id, name: c.name, description: c.description }))}
          initialScores={Object.fromEntries(scores.map((s) => [`${s.entryId}|${s.criterionId}`, s.value]))}
          initialComments={Object.fromEntries(
            comments.map((c) => [c.entryId, { body: c.body, anonymous: c.anonymous }]),
          )}
          initiallySubmitted={!!ballot?.submittedAt}
        />
      )}
    </main>
  );
}
