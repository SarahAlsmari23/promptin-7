"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";

import { cn } from "@/lib/cn";
import { AnimatedNumber } from "@/features/workspace/components/animated-number";
import { ProgressBar } from "@/features/workspace/components/progress-bar";
import type { PromptScoreResult } from "@/features/workspace/lib/constants";

const RADIUS = 28;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

type PromptScoreCardProps = {
  result: PromptScoreResult;
  active?: boolean;
  className?: string;
};

export function PromptScoreCard({
  result,
  active = false,
  className,
}: PromptScoreCardProps) {
  const reduceMotion = useReducedMotion();
  const gradientId = useId().replace(/:/g, "");
  const progress = result.score / 100;

  return (
    <div
      className={cn(
        "rounded-2xl border border-[#0a1a2f]/6 bg-white p-3.5 shadow-[0_10px_30px_-24px_rgba(10,26,47,0.45)] transition-all duration-300",
        active &&
          "border-[#0A66C2]/25 shadow-[0_16px_36px_-20px_rgba(10,102,194,0.45)]",
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <div className="relative size-[72px] shrink-0">
          <svg viewBox="0 0 72 72" className="size-full -rotate-90">
            <circle
              cx="36"
              cy="36"
              r={RADIUS}
              fill="none"
              stroke="#e8eef5"
              strokeWidth="6"
            />
            <motion.circle
              cx="36"
              cy="36"
              r={RADIUS}
              fill="none"
              stroke={`url(#${gradientId})`}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              initial={
                reduceMotion
                  ? { strokeDashoffset: CIRCUMFERENCE * (1 - progress) }
                  : { strokeDashoffset: CIRCUMFERENCE }
              }
              animate={{
                strokeDashoffset: active
                  ? CIRCUMFERENCE * (1 - progress)
                  : CIRCUMFERENCE,
              }}
              transition={{
                duration: reduceMotion ? 0 : 1.2,
                ease: [0.22, 1, 0.36, 1],
              }}
            />
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#0A66C2" />
                <stop offset="100%" stopColor="#378FE9" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <AnimatedNumber
              value={result.score}
              enabled={active}
              className="text-lg font-semibold text-[#0a1a2f]"
            />
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold tracking-wide text-[#8a97a8] uppercase">
            Prompt Score
          </p>
          <p className="mt-0.5 text-sm font-semibold text-[#0a1a2f]">
            Breakdown
          </p>
          <div className="mt-2 space-y-1.5">
            {result.breakdown.map((item, index) => (
              <div
                key={item.label}
                className="grid grid-cols-[1fr_auto] gap-x-2 gap-y-0.5"
              >
                <span className="text-[10px] font-medium text-[#5a6b81]">
                  {item.label}
                </span>
                <span className="text-[10px] font-semibold text-[#0a1a2f] tabular-nums">
                  {active ? item.value : "—"}
                </span>
                <ProgressBar
                  value={active ? item.value : 0}
                  animate={active}
                  delay={0.15 + index * 0.08}
                  className="col-span-2"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
