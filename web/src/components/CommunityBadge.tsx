import { cn } from "@/lib/utils";

/** Sharp badge identifying an unofficial or partner-server edition (e.g. `Rat Cave`). */
export function CommunityBadge({ community, className }: { community?: string | null; className?: string }) {
  if (!community) return null;
  return (
    <span
      className={cn(
        "inline-flex items-center border border-pop/80 bg-background px-2 py-0.5 font-mono text-[0.68rem] leading-tight font-semibold tracking-[0.14em] text-pop uppercase",
        className,
      )}
    >
      {community}
    </span>
  );
}
