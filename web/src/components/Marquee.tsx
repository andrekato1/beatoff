import { cn } from "@/lib/utils";

/**
 * Words that scroll endlessly, sideways like tape across the page or down a column like the
 * stacked titles on a band flyer. Pure CSS and decorative. `itemClassName` can style items by
 * position, for example alternating filled and outlined type.
 */
export function Marquee({
  items,
  className,
  itemClassName,
  vertical = false,
  reverse = false,
  separator = true,
  duration = 30,
}: {
  items: string[];
  className?: string;
  itemClassName?: (index: number) => string;
  vertical?: boolean;
  reverse?: boolean;
  separator?: boolean;
  duration?: number;
}) {
  // Two identical halves, so sliding by -50% loops without a seam.
  const half = [...items, ...items, ...items];
  const animation = vertical ? "animate-marquee-y" : reverse ? "animate-marquee-reverse" : "animate-marquee";
  return (
    // Vertical text flows top to bottom, so the same row layout stacks down the column.
    <div
      aria-hidden
      className={cn("flex overflow-hidden select-none", vertical && "[writing-mode:vertical-rl]", className)}
    >
      <div
        className={cn("flex shrink-0 motion-reduce:animate-none", animation)}
        style={{ "--marquee-duration": `${duration}s` } as React.CSSProperties}
      >
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 items-center">
            {half.map((item, i) => (
              <span key={i} className={cn("flex items-center gap-6 pe-6", itemClassName?.(i))}>
                {item}
                {separator && <span className="text-[0.6em]">✦</span>}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
