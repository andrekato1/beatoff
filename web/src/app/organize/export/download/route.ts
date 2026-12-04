import { getCurrentUser, isOrganizer } from "@/lib/auth";
import { exportDataset, type ExportDataset } from "@/lib/export";

const VALID_DATASETS = new Set<ExportDataset>(["editions", "entries", "comments", "people", "edition"]);

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!isOrganizer(user)) {
    return new Response("Forbidden", { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const raw = searchParams.get("dataset");
  if (!raw || !VALID_DATASETS.has(raw as ExportDataset)) {
    return new Response("Unknown export dataset", { status: 400 });
  }

  const editionId = searchParams.get("editionId") ?? undefined;
  const result = await exportDataset(raw as ExportDataset, editionId);
  if (!result) {
    return new Response("Edition not found", { status: 404 });
  }

  return new Response(result.csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${result.filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
