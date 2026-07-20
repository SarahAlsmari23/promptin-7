"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

export function useAnimatedNumber(
  target: number,
  {
    duration = 1200,
    enabled = true,
  }: { duration?: number; enabled?: boolean } = {},
) {
  const reduceMotion = useReducedMotion();
  const [value, setValue] = useState(enabled && !reduceMotion ? 0 : target);

  useEffect(() => {
    if (!enabled) {
      setValue(0);
      return;
    }

    if (reduceMotion) {
      setValue(target);
      return;
    }

    let frame = 0;
    const start = performance.now();
    setValue(0);

    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [duration, enabled, reduceMotion, target]);

  return value;
}
