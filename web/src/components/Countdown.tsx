"use client";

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
    <div className="countdown" role="timer" aria-live="off">
      <p className="countdown-label">{label}</p>
      <span className="countdown-unit">
        <b suppressHydrationWarning>{p.d}</b>
        <span>{p.d === 1 ? "day" : "days"}</span>
      </span>
      <span className="countdown-unit">
        <b suppressHydrationWarning>{String(p.h).padStart(2, "0")}</b>
        <span>hours</span>
      </span>
      <span className="countdown-unit">
        <b suppressHydrationWarning>{String(p.m).padStart(2, "0")}</b>
        <span>minutes</span>
      </span>
    </div>
  );
}
