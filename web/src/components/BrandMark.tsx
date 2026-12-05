import { cn } from "@/lib/utils";

const B_PATH =
  "M6.5 4.5 H19.2 C23 4.5 25.3 6.5 25.3 9.7 C25.3 12 23.9 13.7 21.8 14.5 C24.5 15.2 26.3 17.3 26.3 20.6 C26.3 24.4 23.4 27.5 18.8 27.5 H6.5 Z M12.3 9.2 V13.1 H17.4 C18.8 13.1 19.6 12.4 19.6 11.15 C19.6 9.9 18.8 9.2 17.4 9.2 Z M12.3 17.7 V22.7 H18.1 C19.7 22.7 20.6 21.8 20.6 20.2 C20.6 18.6 19.7 17.7 18.1 17.7 Z";

const PULSE_POINTS = "2,15.6 10.6,15.6 13.6,9.4 17.6,21.8 20.6,15.6 30,15.6";

/**
 * Beatoff geometric B-Pulse mark. Place inside a `.group` link or button so hovering sweeps an
 * electric beat pulse across the waveform.
 */
export function BrandMark({ size = 36, className }: { size?: number; className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      width={size}
      height={size}
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      <rect width="32" height="32" fill="#000000" />
      <path fill="#FFFFFF" fillRule="evenodd" d={B_PATH} />
      <polyline
        points={PULSE_POINTS}
        fill="none"
        stroke="#000000"
        strokeWidth="5"
        strokeLinecap="butt"
        strokeLinejoin="miter"
      />
      <polyline
        points={PULSE_POINTS}
        fill="none"
        stroke="#C45AFF"
        strokeWidth="2.5"
        strokeLinecap="butt"
        strokeLinejoin="miter"
      />
      <polyline
        points={PULSE_POINTS}
        pathLength={100}
        fill="none"
        stroke="#FFF559"
        strokeWidth="2.6"
        strokeLinecap="butt"
        strokeLinejoin="miter"
        className="brand-pulse-wave"
      />
      <rect x="1" y="1" width="30" height="30" fill="none" stroke="#FFFFFF" strokeWidth="2" />
    </svg>
  );
}
