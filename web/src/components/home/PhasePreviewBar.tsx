import Link from "next/link";
import { PREVIEW_PHASES, type PreviewPhase } from "@/lib/home-preview";
import { type Phase, PHASE_LABEL } from "@/lib/phase";
import { cn } from "@/lib/utils";

/** Development-only bar at the top of the home page to preview every stage without editing the database. */
export function PhasePreviewBar({ active, livePhase }: { active: PreviewPhase | null; livePhase: Phase }) {
  return (
    <aside
      aria-label="Phase preview"
      className="flex flex-wrap items-center gap-1.5 border-b border-foreground bg-background px-4 py-2 font-mono text-[0.65rem] uppercase md:px-10"
    >
      <span className="px-1.5 tracking-[0.2em] text-pop">Dev stage</span>
      <Link
        href="/"
        data-no-transition
        aria-current={active === null ? "page" : undefined}
        className={cn(
          "border px-2 py-1 no-underline transition-colors",
          active === null
            ? "border-primary bg-primary text-primary-foreground"
            : "border-foreground/30 text-muted-foreground hover:border-foreground hover:text-foreground",
        )}
      >
        Live ({PHASE_LABEL[livePhase]})
      </Link>
      {PREVIEW_PHASES.map((phase) => (
        <Link
          key={phase}
          href={`/?phase=${phase}`}
          data-no-transition
          aria-current={active === phase ? "page" : undefined}
          className={cn(
            "border px-2 py-1 no-underline transition-colors",
            active === phase
              ? "border-pop bg-pop text-pop-foreground"
              : "border-foreground/30 text-muted-foreground hover:border-foreground hover:text-foreground",
          )}
        >
          {phase}
        </Link>
      ))}
    </aside>
  );
}
