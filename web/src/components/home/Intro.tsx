"use client";

import { useLenis } from "lenis/react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { createContext, use, useEffect, useRef, useState } from "react";
import { INTRO_KEY } from "@/lib/intro";

const IntroReady = createContext(true);

/** Whether the page's entrance animations may start: true once the intro is out of the way. */
export function useIntroReady() {
  return use(IntroReady);
}

type Stage = "pending" | "playing" | "revealing" | "done";

/**
 * Plays the short intro over the page once per session, then lets the page animate in.
 * The overlay is in the server HTML so the page never flashes before it; the root layout's
 * INTRO_SKIP_SCRIPT hides it at once for visitors who've already seen it or who ask for less motion.
 */
export function IntroGate({ children }: { children: React.ReactNode }) {
  const [stage, setStage] = useState<Stage>("pending");
  // Decide once per mount: React runs effects twice in development, and the second run would
  // otherwise see the key the first one just wrote.
  const decided = useRef(false);

  useEffect(() => {
    if (decided.current) return;
    decided.current = true;
    const skip = sessionStorage.getItem(INTRO_KEY) || matchMedia("(prefers-reduced-motion: reduce)").matches;
    sessionStorage.setItem(INTRO_KEY, "1");
    // Reading the browser's session state can only happen after hydration.
    setStage(skip ? "done" : "playing");
  }, []);

  return (
    <IntroReady value={stage === "revealing" || stage === "done"}>
      {stage !== "done" && (
        <IntroOverlay
          stage={stage}
          onReveal={() => setStage((s) => (s === "playing" ? "revealing" : s))}
          onDone={() => setStage("done")}
        />
      )}
      {children}
    </IntroReady>
  );
}

const COUNT_FOR = 1.8; // seconds the loader counts from 0 to 100
const REVEAL_AT = 2.1; // seconds until the curtains lift
const LETTERS = "BEATOFF".split("");
const EASE = [0.76, 0, 0.24, 1] as const;
const SOFT = [0.22, 1, 0.36, 1] as const;

function IntroOverlay({
  stage,
  onReveal,
  onDone,
}: {
  stage: Exclude<Stage, "done">;
  onReveal: () => void;
  onDone: () => void;
}) {
  const lenis = useLenis();
  const playing = stage !== "pending";
  const revealing = stage === "revealing";
  const progress = useMotionValue(0);
  const counter = useTransform(progress, (v) => String(Math.round(v)).padStart(3, "0"));
  const bar = useTransform(progress, [0, 100], [0, 1]);

  // Hold the page still while the loader plays; any key or click skips ahead to the reveal.
  useEffect(() => {
    if (stage !== "playing") return;
    // The intro always lands on the top of the page, even when the browser restored a scroll position.
    window.scrollTo(0, 0);
    lenis?.stop();
    const count = animate(progress, 100, { duration: COUNT_FOR, delay: 0.2, ease: [0.65, 0, 0.35, 1] });
    const reveal = setTimeout(onReveal, REVEAL_AT * 1000);
    window.addEventListener("keydown", onReveal);
    return () => {
      count.stop();
      clearTimeout(reveal);
      window.removeEventListener("keydown", onReveal);
      lenis?.start();
    };
  }, [stage, lenis, onReveal, progress]);

  const lifted = { clipPath: revealing ? "inset(0% 0% 100% 0%)" : "inset(0% 0% 0% 0%)" };

  return (
    <div data-intro-overlay aria-hidden onClick={onReveal} className="fixed inset-0 z-100 cursor-pointer select-none">
      {/* Two curtains: the black loader lifts first, then the fuchsia one behind it. */}
      <motion.div
        className="absolute inset-0 bg-primary"
        initial={false}
        animate={lifted}
        transition={{ duration: 0.7, delay: revealing ? 0.12 : 0, ease: EASE }}
        onAnimationComplete={() => revealing && onDone()}
      />
      <motion.div
        className="absolute inset-0 bg-background p-6 md:p-10"
        initial={false}
        animate={lifted}
        transition={{ duration: 0.7, ease: EASE }}
      >
        {playing && (
          <motion.div
            className="flex h-full flex-col justify-between"
            animate={revealing ? { opacity: 0, y: -24 } : { opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: SOFT }}
          >
            <motion.div
              className="flex items-start justify-between font-mono text-[0.7rem] tracking-[0.3em] text-muted-foreground uppercase"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6 }}
            >
              <span>A JLR community event</span>
              <span className="hidden sm:inline">Loading</span>
            </motion.div>

            <p className="flex justify-center overflow-hidden font-display text-[16vw] leading-[0.9] md:text-[11vw]">
              {LETTERS.map((l, i) => (
                <motion.span
                  key={i}
                  className={i >= 4 ? "inline-block text-primary" : "inline-block"}
                  initial={{ y: "110%" }}
                  animate={{ y: "0%" }}
                  transition={{ delay: 0.15 + i * 0.06, duration: 0.9, ease: SOFT }}
                >
                  {l}
                </motion.span>
              ))}
            </p>

            <div className="flex flex-col gap-4">
              <div className="flex items-end justify-between">
                <span className="font-script text-xl text-pop md:text-3xl">tuning up…</span>
                <motion.span className="font-display text-6xl leading-none tabular-nums md:text-8xl">
                  {counter}
                </motion.span>
              </div>
              <div className="h-px w-full bg-border">
                <motion.div className="h-full origin-left bg-primary" style={{ scaleX: bar }} />
              </div>
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
