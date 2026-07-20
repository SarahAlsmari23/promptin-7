"use client";

import { cn } from "@/lib/cn";
import { useAnimatedNumber } from "@/features/workspace/hooks/use-animated-number";

type AnimatedNumberProps = {
  value: number;
  enabled?: boolean;
  duration?: number;
  className?: string;
};

export function AnimatedNumber({
  value,
  enabled = true,
  duration = 1200,
  className,
}: AnimatedNumberProps) {
  const display = useAnimatedNumber(value, { enabled, duration });

  return <span className={cn("tabular-nums", className)}>{display}</span>;
}
