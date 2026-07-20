"use client";

import { motion, useReducedMotion } from "framer-motion";

import { DashboardPanel } from "@/features/dashboard/components/section/dashboard-panel";
import { SectionHeader } from "@/features/dashboard/components/section/section-header";
import type { ConsensusSummary } from "@/features/dashboard/lib/types";

type ConsensusSummaryCardProps = {
  summary: ConsensusSummary;
  className?: string;
};

const models = [
  { key: "gpt" as const, label: "GPT", accent: "#10a37f" },
  { key: "gemini" as const, label: "Gemini", accent: "#4285f4" },
  { key: "consensus" as const, label: "Consensus", accent: "#0A66C2" },
];

export function ConsensusSummaryCard({
  summary,
  className,
}: ConsensusSummaryCardProps) {
  const reduceMotion = useReducedMotion();

  return (
    <DashboardPanel className={className}>
      <SectionHeader
        title="AI consensus summary"
        description={`${summary.agreementRate}% model agreement this week`}
      />
      <div className="space-y-3">
        {models.map((model, index) => {
          const value = summary[model.key];
          return (
            <div key={model.key}>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-semibold text-[#0a1a2f]">
                  {model.label}
                </span>
                <span className="font-semibold text-[#5a6b81]">{value}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-[#0a1a2f]/[0.06]">
                <motion.div
                  className="h-full rounded-full"
                  style={{ backgroundColor: model.accent }}
                  initial={reduceMotion ? false : { width: 0 }}
                  animate={{ width: `${value}%` }}
                  transition={{
                    duration: 0.75,
                    delay: index * 0.08,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </DashboardPanel>
  );
}
