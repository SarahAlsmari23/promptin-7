"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Clock3,
  Layers3,
  Sparkles,
  WandSparkles,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

import { routes } from "@/config/routes";
import { DashboardPanel } from "@/features/dashboard/components/section/dashboard-panel";
import type { ContinueSession } from "@/features/dashboard/lib/types";
import { cn } from "@/lib/cn";

type PromptStudioCardProps = {
  session: ContinueSession;
  className?: string;
};

export function PromptStudioCard({
  session,
  className,
}: PromptStudioCardProps) {
  const reduceMotion = useReducedMotion();

  return (
    <DashboardPanel
      className={cn(
        "relative overflow-hidden border-[#0A66C2]/15 bg-gradient-to-br from-white via-[#f7fbff] to-[#eaf3fc]",
        className,
      )}
      padding="lg"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-16 size-64 rounded-full bg-[#378FE9]/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 left-10 size-56 rounded-full bg-[#0A66C2]/15 blur-3xl"
      />

      <div className="relative grid gap-6 lg:grid-cols-[1.35fr_0.65fr] lg:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0A66C2]/15 bg-white/80 px-2.5 py-1 text-[11px] font-semibold tracking-[0.12em] text-[#0A66C2] uppercase">
              <WandSparkles className="size-3" />
              Prompt Studio
            </span>
            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 uppercase">
              In progress
            </span>
          </div>

          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-[#0a1a2f] sm:text-[1.75rem]">
            Continue where you left off.
          </h2>
          <p className="mt-1.5 text-sm text-[#5a6b81]">
            Your draft is ready for the final polish before generate.
          </p>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StudioStat label="Current draft" value={session.type} />
            <StudioStat label="Progress" value={`${session.progress}%`} />
            <StudioStat
              label="Fields completed"
              value={`${session.fieldsCompleted} of ${session.fieldsTotal}`}
            />
            <StudioStat
              label="Estimated time"
              value={`${session.estimatedMinutes} minutes`}
              icon={<Clock3 className="size-3.5" />}
            />
          </div>

          <div className="mt-5">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-medium text-[#5a6b81]">Draft progress</span>
              <span className="font-semibold text-[#0A66C2]">
                {session.progress}%
              </span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-[#0a1a2f]/[0.06]">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-[#0A66C2] to-[#378FE9]"
                initial={reduceMotion ? false : { width: 0 }}
                animate={{ width: `${session.progress}%` }}
                transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <motion.div
              whileHover={reduceMotion ? undefined : { y: -1 }}
              transition={{ duration: 0.2 }}
            >
              <Link
                href={session.href}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-[#1f7fd6] to-[#0A66C2] px-5 text-sm font-semibold text-white shadow-[0_16px_32px_-16px_rgba(10,102,194,0.95)] transition-opacity hover:opacity-95"
              >
                Continue Draft
                <ArrowRight className="size-4" />
              </Link>
            </motion.div>
            <Link
              href={routes.studio}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl border border-[#0a1a2f]/10 bg-white/80 px-5 text-sm font-semibold text-[#0a1a2f] transition-colors hover:border-[#0A66C2]/25 hover:text-[#0A66C2]"
            >
              <Sparkles className="size-4" />
              Start New Prompt
            </Link>
          </div>
        </div>

        <div className="rounded-[1.25rem] border border-white/70 bg-white/70 p-4 shadow-[0_18px_40px_-30px_rgba(10,26,47,0.45)] backdrop-blur">
          <div className="flex items-center gap-2 text-[#0A66C2]">
            <Layers3 className="size-4" />
            <span className="text-[11px] font-semibold tracking-[0.1em] uppercase">
              Preview
            </span>
          </div>
          <p className="mt-3 text-sm font-semibold text-[#0a1a2f]">
            {session.title}
          </p>
          <p className="mt-1 text-xs text-[#8a97a8]">
            Edited {session.lastEdited}
          </p>
          <div className="mt-4 rounded-xl border border-[#0A66C2]/12 bg-[#0A66C2]/[0.04] px-3 py-3">
            <p className="text-[11px] font-medium text-[#8a97a8]">
              Prompt Score preview
            </p>
            <p className="mt-1 text-3xl font-semibold tracking-tight text-[#0A66C2]">
              {session.promptScorePreview}
            </p>
          </div>
        </div>
      </div>
    </DashboardPanel>
  );
}

function StudioStat({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon?: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-[#0a1a2f]/8 bg-white/75 px-3.5 py-3">
      <p className="text-[11px] font-medium text-[#8a97a8]">{label}</p>
      <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-[#0a1a2f]">
        {icon}
        {value}
      </p>
    </div>
  );
}
