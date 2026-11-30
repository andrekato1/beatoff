"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { useIntroReady } from "./Intro";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Fades and slides its content up after the intro (on scroll, or immediately for hero content). */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 32,
  immediate = false,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  immediate?: boolean;
}) {
  const ready = useIntroReady();
  const target = ready ? { opacity: 1, y: 0 } : undefined;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      animate={immediate ? target : undefined}
      whileInView={immediate ? undefined : target}
      viewport={immediate ? undefined : { once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.8, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/** A headline whose words rise out of a mask one after another once the intro is done. */
export function SplitHeading({
  text,
  className,
  id,
  delay = 0,
}: {
  text: string;
  className?: string;
  id?: string;
  delay?: number;
}) {
  const ready = useIntroReady();
  const words = text.split(" ");
  return (
    <h1 className={className} id={id}>
      {words.map((word, i) => (
        <span key={i}>
          <span className="inline-block overflow-hidden pb-[0.08em] align-bottom">
            <motion.span
              className="inline-block"
              initial={{ y: "105%" }}
              animate={ready ? { y: "0%" } : undefined}
              transition={{ duration: 0.9, delay: delay + i * 0.06, ease: EASE }}
            >
              {word}
            </motion.span>
          </span>
          {i < words.length - 1 && " "}
        </span>
      ))}
    </h1>
  );
}

/** Decorative giant letters that rise out of a mask one by one once the intro is done. */
export function RevealLetters({
  text,
  className,
  accentClassName,
  accentFrom = Infinity,
  delay = 0,
}: {
  text: string;
  className?: string;
  /** Classes for the letters from `accentFrom` on, such as a second color for half the word. */
  accentClassName?: string;
  accentFrom?: number;
  delay?: number;
}) {
  const ready = useIntroReady();
  return (
    <p aria-hidden className={cn("flex overflow-hidden select-none", className)}>
      {text.split("").map((letter, i) => (
        <motion.span
          key={i}
          className={cn("inline-block", i >= accentFrom && accentClassName)}
          initial={{ y: "105%" }}
          animate={ready ? { y: "0%" } : undefined}
          transition={{ duration: 0.9, delay: delay + i * 0.05, ease: EASE }}
        >
          {letter}
        </motion.span>
      ))}
    </p>
  );
}

const CHAR_STEP_S = 0.06;
const SPACE_PAUSE_S = 0.07;
const LINE_PAUSE_S = 0.16;

/** Decorative marker handwriting that writes itself stroke-by-stroke across each line once the intro is done. */
export function ScriptWrite({ lines, className, delay = 0 }: { lines: string[]; className?: string; delay?: number }) {
  const ready = useIntroReady();
  const schedule = lines.map((line) => line.split(""));
  const timestamps: number[][] = [];
  let cursor = delay;
  for (let l = 0; l < schedule.length; l++) {
    if (l > 0) cursor += LINE_PAUSE_S;
    const lineTimes: number[] = [];
    for (const ch of schedule[l]) {
      lineTimes.push(cursor);
      cursor += ch === " " ? SPACE_PAUSE_S : CHAR_STEP_S;
    }
    timestamps.push(lineTimes);
  }

  return (
    <p aria-hidden className={cn("select-none", className)}>
      {schedule.map((chars, l) => (
        <span key={l} className="block whitespace-pre">
          {chars.map((ch, c) => {
            if (ch === " ") return " ";
            const isSlash = ch === "!";
            return (
              <motion.span
                key={c}
                className="inline-block"
                initial={{
                  clipPath: isSlash ? "inset(-10% -15% 110% -10%)" : "inset(-20% 105% -20% -5%)",
                  opacity: 0.25,
                  y: isSlash ? -3 : 3,
                  rotate: isSlash ? 6 : -4,
                }}
                animate={
                  ready
                    ? {
                        clipPath: "inset(-20% -15% -20% -10%)",
                        opacity: 1,
                        y: 0,
                        rotate: 0,
                      }
                    : undefined
                }
                transition={{
                  duration: isSlash ? 0.16 : 0.15,
                  delay: timestamps[l][c],
                  ease: EASE,
                }}
              >
                {ch}
              </motion.span>
            );
          })}
        </span>
      ))}
    </p>
  );
}
