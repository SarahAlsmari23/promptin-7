"use client";

import { motion } from "framer-motion";

import { cn } from "@/lib/cn";
import { AnimatedNumber } from "@/features/workspace/components/animated-number";
import type { AiModelScore } from "@/features/workspace/lib/constants";

type AiConsensusCardProps = {
  scores: AiModelScore[];
  revealed: Partial<Record<AiModelScore["id"], boolean>>;
  className?: string;
};

export function AiConsensusCard({
  scores,
  revealed,
  className,
}: AiConsensusCardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-[#0a1a2f]/6 bg-white p-3.5 shadow-[0_10px_30px_-24px_rgba(10,26,47,0.45)]",
        className,
      )}
    >
      <p className="text-[10px] font-medium tracking-wide text-[#8a97a8] uppercase">
        AI Consensus
      </p>
      <div className="mt-2.5 grid grid-cols-3 gap-2">
        {scores.map((score) => {
          const active = Boolean(revealed[score.id]);
          return (
            <motion.div
              key={score.id}
              initial={false}
              animate={{
                opacity: active ? 1 : 0.4,
                y: active ? 0 : 4,
                scale: active ? 1 : 0.98,
              }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className={cn(
                "rounded-xl border border-[#0a1a2f]/6 bg-[#fbfcfe] px-2 py-2.5 text-center",
                active &&
                  "border-transparent shadow-[0_8px_20px_-14px_rgba(10,26,47,0.35)]",
              )}
              style={
                active
                  ? {
                      background: `linear-gradient(180deg, ${score.accent}14, #fbfcfe)`,
                    }
                  : undefined
              }
            >
              <div className="flex items-center justify-center gap-1">
                <span
                  className="size-1.5 rounded-full"
                  style={{ backgroundColor: score.accent }}
                />
                <p className="text-[10px] font-semibold text-[#5a6b81]">
                  {score.label}
                </p>
              </div>
              <p className="mt-1 text-base font-semibold text-[#0a1a2f]">
                {active ? (
                  <AnimatedNumber
                    value={score.score}
                    enabled={active}
                    duration={700}
                  />
                ) : (
                  "—"
                )}
              </p>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
