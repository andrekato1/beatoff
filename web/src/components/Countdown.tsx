"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";

function parts(target: number) {
  const s = Math.max(0, Math.floor((target - Date.now()) / 1000));
  return {
    d: Math.floor(s / 86400),
    h: Math.floor((s % 86400) / 3600),
    m: Math.floor((s % 3600) / 60),
  };
}

/** Days, hours and minutes until a moment. Renders the server's value first, then ticks. */
export function Countdown({ to, label }: { to: string; label: string }) {
  const target = new Date(to).getTime();
  const [p, setP] = useState(() => parts(target));
  useEffect(() => {
    const id = setInterval(() => setP(parts(target)), 15000);
    return () => clearInterval(id);
  }, [target]);

  return (
    <div className="flex flex-col gap-3" role="timer" aria-live="off">
      <p className="self-start bg-background/60 px-2 py-0.5 font-mono text-xs tracking-widest text-foreground/85 uppercase backdrop-blur-xs">
        {label}
      </p>
      <div className="flex">
        <Unit value={String(p.d)} unit={p.d === 1 ? "day" : "days"} />
        <Unit value={String(p.h).padStart(2, "0")} unit="hours" />
        <Unit value={String(p.m).padStart(2, "0")} unit="minutes" />
      </div>
    </div>
  );
}

function Unit({ value, unit }: { value: string; unit: string }) {
  return (
    <span className="flex min-w-22 flex-col items-start gap-2 border border-foreground bg-background/65 px-3 pt-3 pb-2.5 backdrop-blur-xs not-first:border-l-0">
      <b className="relative block overflow-hidden font-display text-5xl leading-none tabular-nums md:text-6xl">
        {/* A new key remounts the digits, so each change drops in from above. */}
        <motion.span
          key={value}
          className="block"
          suppressHydrationWarning
          initial={{ y: "-100%" }}
          animate={{ y: "0%" }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
          {value}
        </motion.span>
      </b>
      <span className="font-mono text-[0.65rem] tracking-widest text-muted-foreground uppercase">{unit}</span>
    </span>
  );
}
