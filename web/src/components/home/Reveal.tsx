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
