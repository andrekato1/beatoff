import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getBallot, loadVotingContext, votingBlocker } from "@/lib/voting";
import { VotingSession } from "./VotingSession";

export const metadata = { title: "Voting session" };

export default async function VoteSessionPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<{ entry?: string }>;
}) {
  const { slug } = await params;
  const sp = searchParams ? await searchParams : {};
  const user = await requireUser(`/editions/${slug}/vote/session`);
  const ctx = await loadVotingContext(slug, user);
  if (!ctx || ctx.edition.phase === "draft") notFound();

  const { edition, criteria, scorable } = ctx;
  const blocker = votingBlocker(user, edition.phase);
  if (blocker || scorable.length === 0 || criteria.length === 0) {
    redirect(`/editions/${slug}/vote`);
  }

  const { ballot, scores, comments } = await getBallot(edition.id, user.id);

  return (
    <VotingSession
      slug={slug}
      editionLabel={`Beatoff #${edition.number} · ${edition.theme}`}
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
      criteria={criteria.map((c) => ({ id: c.id, name: c.name, description: c.description, weight: c.weight }))}
      initialScores={Object.fromEntries(scores.map((s) => [`${s.entryId}|${s.criterionId}`, s.value]))}
      initialComments={Object.fromEntries(comments.map((c) => [c.entryId, { body: c.body, anonymous: c.anonymous }]))}
      initiallySubmitted={!!ballot?.submittedAt}
      initialEntryId={sp.entry}
    />
  );
}
