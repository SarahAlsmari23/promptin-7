"use client";

import { motion, useReducedMotion } from "framer-motion";

import { cn } from "@/lib/cn";

type ProgressBarProps = {
  value: number;
  max?: number;
  className?: string;
  trackClassName?: string;
  barClassName?: string;
  animate?: boolean;
  delay?: number;
};

export function ProgressBar({
  value,
  max = 100,
  className,
  trackClassName,
  barClassName,
  animate = true,
  delay = 0,
}: ProgressBarProps) {
  const reduceMotion = useReducedMotion();
  const percent = Math.max(0, Math.min(100, (value / max) * 100));

  return (
    <div
      className={cn(
        "h-1.5 overflow-hidden rounded-full bg-[#e8eef5]",
        trackClassName,
        className,
      )}
    >
      <motion.div
        className={cn(
          "h-full rounded-full bg-gradient-to-r from-[#0A66C2] to-[#378FE9]",
          barClassName,
        )}
        initial={
          animate && !reduceMotion ? { width: 0 } : { width: `${percent}%` }
        }
        animate={{ width: `${percent}%` }}
        transition={{
          duration: reduceMotion ? 0 : 0.9,
          ease: [0.22, 1, 0.36, 1],
          delay: reduceMotion ? 0 : delay,
        }}
      />
    </div>
  );
}
