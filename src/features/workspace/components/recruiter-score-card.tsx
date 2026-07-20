"use client";

import { motion } from "framer-motion";

import { cn } from "@/lib/cn";
import type { RecruiterScoreResult } from "@/features/workspace/lib/constants";

type RecruiterScoreCardProps = {
  result: RecruiterScoreResult;
  visible?: boolean;
  className?: string;
};

export function RecruiterScoreCard({
  result,
  visible = false,
  className,
}: RecruiterScoreCardProps) {
  return (
    <motion.div
      initial={false}
      animate={{
        opacity: visible ? 1 : 0.35,
        y: visible ? 0 : 6,
        filter: visible ? "blur(0px)" : "blur(0px)",
      }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "flex flex-col justify-between rounded-2xl border border-[#0a1a2f]/6 bg-white p-3.5 shadow-[0_10px_30px_-24px_rgba(10,26,47,0.45)]",
        visible &&
          "border-[#28c840]/25 shadow-[0_16px_36px_-20px_rgba(40,200,64,0.35)]",
        className,
      )}
    >
      <p className="text-[10px] font-medium tracking-wide text-[#8a97a8] uppercase">
        Recruiter Score
      </p>
      <p className="mt-2 text-sm font-semibold text-[#0a1a2f]">
        {visible ? result.label : "—"}
      </p>
      <div className="mt-2 flex gap-0.5">
        {Array.from({ length: 5 }).map((_, index) => (
          <span
            key={index}
            className={cn(
              "h-1.5 flex-1 rounded-full transition-colors duration-300",
              visible && index < result.rating
                ? "bg-[#28c840]"
                : "bg-[#e8eef5]",
            )}
          />
        ))}
      </div>
    </motion.div>
  );
}
