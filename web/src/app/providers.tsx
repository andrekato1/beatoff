"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactLenis } from "lenis/react";
import { MotionConfig, useReducedMotion } from "motion/react";
import { useState } from "react";

/** Client-side providers for every page: data fetching, smooth scrolling and motion settings. */
export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({ defaultOptions: { queries: { staleTime: 60_000 } } }));
  // People who ask for less motion get native wheel scrolling and no transform animations.
  const reduceMotion = useReducedMotion();

  return (
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion="user">
        <ReactLenis root options={{ lerp: 0.1, anchors: true, smoothWheel: !reduceMotion }}>
          {children}
        </ReactLenis>
      </MotionConfig>
    </QueryClientProvider>
  );
}
