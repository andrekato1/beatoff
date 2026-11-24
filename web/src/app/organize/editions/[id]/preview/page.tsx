import Link from "next/link";
import { notFound } from "next/navigation";
import { getComments, getEditionById } from "@/lib/data";
import { tallyEdition } from "@/lib/tally";
import { ResultsView } from "@/components/ResultsView";

export const metadata = { title: "Results preview" };

/** Live results from the ballots so far. Only organizers reach this (see the organize layout). */
export default async function PreviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const edition = await getEditionById(id);
  if (!edition) notFound();
  const { ranked, awards, criteria, voterCount } = await tallyEdition(id);
  const comments = await getComments(ranked.map((r) => r.id));

  return (
    <>
      <p className="notice">
        Preview from {voterCount} submitted {voterCount === 1 ? "ballot" : "ballots"}. Nothing here is public until you publish.{" "}
        <Link href={`/organize/editions/${id}#results`}>Back to the edition</Link>
      </p>
      <ResultsView
        edition={{ ...edition, resultsPublishedAt: null }}
        criteria={criteria}
        ranked={ranked}
        awards={awards}
        comments={comments}
        voterCount={voterCount}
        preview
      />
    </>
  );
}
