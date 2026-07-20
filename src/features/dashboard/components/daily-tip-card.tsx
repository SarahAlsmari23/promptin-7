"use client";

import { useState } from "react";
import { Lightbulb, RefreshCw } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import { toast } from "sonner";

import { DashboardPanel } from "@/features/dashboard/components/section/dashboard-panel";
import type { DailyTip } from "@/features/dashboard/lib/types";
import { cn } from "@/lib/cn";

type DailyTipCardProps = {
  tips: DailyTip[];
  className?: string;
};

export function DailyTipCard({ tips, className }: DailyTipCardProps) {
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const tip = tips[index % tips.length];

  return (
    <DashboardPanel className={cn("relative overflow-hidden", className)}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#0A66C2]/[0.06] to-transparent"
      />
      <div className="relative">
        <div className="mb-3 flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-xl bg-[#0A66C2]/10 text-[#0A66C2]">
            <Lightbulb className="size-4" />
          </span>
          <div>
            <p className="text-[11px] font-semibold tracking-[0.12em] text-[#0A66C2] uppercase">
              {tip.tag}
            </p>
            <p className="text-xs text-[#8a97a8]">Small upgrades, big reach.</p>
          </div>
        </div>

        <div className="rounded-[1.1rem] border border-[#0a1a2f]/8 bg-[#fbfcfe] p-4">
          <h3 className="text-sm font-semibold text-[#0a1a2f]">{tip.title}</h3>
          <p className="mt-2 text-xs leading-relaxed text-[#5a6b81]">
            {tip.body}
          </p>
          <button
            type="button"
            onClick={() => {
              setIndex((current) => (current + 1) % tips.length);
              if (!reduceMotion) {
                toast.success("New tip ready");
              }
            }}
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0A66C2] transition-colors hover:text-[#08539e]"
          >
            <RefreshCw className="size-3.5" />
            Generate Another Tip
          </button>
        </div>
      </div>
    </DashboardPanel>
  );
}
