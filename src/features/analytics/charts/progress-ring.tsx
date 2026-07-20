"use client";

import { ScoreRing } from "@/features/prompt-analyzer/components/score-primitives";
import { cn } from "@/lib/cn";

type ProgressRingProps = {
  value: number;
  max?: number;
  label?: string;
  className?: string;
  size?: number;
};

export function ProgressRing({
  value,
  max = 100,
  label,
  className,
  size = 96,
}: ProgressRingProps) {
  return (
    <div className={cn(className)}>
      <ScoreRing
        score={Math.round(value)}
        max={max}
        size={size}
        label={label}
      />
    </div>
  );
}
