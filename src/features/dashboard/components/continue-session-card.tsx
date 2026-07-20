"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { toast } from "sonner";

import { DashboardPanel } from "@/features/dashboard/components/section/dashboard-panel";
import { SectionHeader } from "@/features/dashboard/components/section/section-header";
import { ScoreBadge } from "@/features/dashboard/components/section/score-badge";
import type { ContinueSession } from "@/features/dashboard/lib/types";

type ContinueSessionCardProps = {
  session: ContinueSession;
  className?: string;
};

export function ContinueSessionCard({
  session,
  className,
}: ContinueSessionCardProps) {
  const reduceMotion = useReducedMotion();

  return (
    <DashboardPanel className={className}>
      <SectionHeader
        title="Continue last session"
        description="Pick up where you left off."
      />

      <div className="rounded-[1.1rem] border border-[#0a1a2f]/8 bg-gradient-to-br from-[#f7fafc] to-white p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-[0.12em] text-[#0A66C2] uppercase">
              {session.type}
            </p>
            <h3 className="mt-1 text-base font-semibold tracking-tight text-[#0a1a2f]">
              {session.progress}% Complete
            </h3>
            <p className="mt-1 text-xs text-[#8a97a8]">
              {session.fieldsCompleted} of {session.fieldsTotal} fields · Edited{" "}
              {session.lastEdited}
            </p>
          </div>
          <ScoreBadge value={session.promptScorePreview} label="PS" size="md" />
        </div>

        <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#0a1a2f]/[0.06]">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-[#0A66C2] to-[#378FE9]"
            initial={reduceMotion ? false : { width: 0 }}
            animate={{ width: `${session.progress}%` }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Link
            href={session.href}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0A66C2] transition-colors hover:text-[#08539e]"
          >
            Continue Editing
            <ArrowRight className="size-4" />
          </Link>
          <button
            type="button"
            onClick={() =>
              toast.message("Draft discarded", {
                description: "This is a demo action. Nothing was deleted.",
              })
            }
            className="text-sm font-medium text-[#8a97a8] transition-colors hover:text-[#0a1a2f]"
          >
            Discard Draft
          </button>
        </div>
      </div>
    </DashboardPanel>
  );
}
