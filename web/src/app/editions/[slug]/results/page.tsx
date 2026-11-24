import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq, isNotNull } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { getComments, getCriteria, getEditionBySlug, getPublishedResults } from "@/lib/data";
import { ResultsView } from "@/components/ResultsView";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const e = await getEditionBySlug((await params).slug);
  return { title: e ? `Beatoff #${e.number} results` : "Results" };
}

export default async function ResultsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const edition = await getEditionBySlug(slug);
  if (!edition || edition.phase === "draft") notFound();

  if (edition.phase !== "results") {
    return (
      <main className="page wrap page-narrow">
        <h1 className="page-title">Results aren’t out yet</h1>
        <p className="page-lede">
          The results for Beatoff #{edition.number} will appear here once the organizers publish them.
        </p>
        <p style={{ marginTop: 28 }}>
          <Link className="btn btn-ghost" href={`/editions/${slug}`}>
            Back to Beatoff #{edition.number}
          </Link>
        </p>
      </main>
    );
  }

  const db = await getDb();
  const [{ ranked, awards }, criteria, voters] = await Promise.all([
    getPublishedResults(edition.id),
    getCriteria(edition.id),
    db
      .select({ id: schema.ballots.id })
      .from(schema.ballots)
      .where(and(eq(schema.ballots.editionId, edition.id), isNotNull(schema.ballots.submittedAt))),
  ]);
  const comments = await getComments(ranked.map((r) => r.id));

  return (
    <ResultsView
      edition={edition}
      criteria={criteria}
      ranked={ranked}
      awards={awards}
      comments={comments}
      voterCount={edition.isArchiveImport && voters.length === 0 ? null : voters.length}
    />
  );
}
