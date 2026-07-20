"use client";

import { motion, useReducedMotion } from "framer-motion";

import { cn } from "@/lib/cn";

type StudioProgressProps = {
  current: number;
  total: number;
  label?: string;
  className?: string;
};

export function StudioProgress({
  current,
  total,
  label,
  className,
}: StudioProgressProps) {
  const reduceMotion = useReducedMotion();
  const percent = Math.round((current / Math.max(total, 1)) * 100);

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between gap-3 text-xs">
        <span className="font-medium text-[#5a6b81]">
          {label ?? `Step ${current} of ${total}`}
        </span>
        <span className="font-semibold text-[#0A66C2]">{percent}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-[#0a1a2f]/[0.06]">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-[#0A66C2] to-[#378FE9]"
          initial={reduceMotion ? false : { width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
    </div>
  );
}
