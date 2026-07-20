"use client";

import Link from "next/link";
import {
  ArrowLeft,
  FileText,
  LineChart,
  ScanSearch,
  Settings,
  WandSparkles,
  type LucideIcon,
} from "lucide-react";

import { routes } from "@/config/routes";
import { DashboardPanel } from "@/features/dashboard/components/section/dashboard-panel";
import { MotionSection } from "@/features/dashboard/components/section/motion-section";

const icons = {
  studio: WandSparkles,
  analyzer: ScanSearch,
  prompts: FileText,
  analytics: LineChart,
  settings: Settings,
} as const;

export type ComingSoonIcon = keyof typeof icons;

type ComingSoonPageProps = {
  title: string;
  description: string;
  icon: ComingSoonIcon;
  highlights?: string[];
};

export function ComingSoonPage({
  title,
  description,
  icon,
  highlights = [
    "Production UI patterns already in place",
    "Mock data layer ready for live APIs",
    "Navigation and auth protection wired",
  ],
}: ComingSoonPageProps) {
  const Icon: LucideIcon = icons[icon];

  return (
    <MotionSection className="mx-auto max-w-2xl">
      <DashboardPanel
        padding="lg"
        className="relative overflow-hidden text-center"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 left-1/2 size-48 -translate-x-1/2 rounded-full bg-[#378FE9]/15 blur-3xl"
        />
        <span className="relative mx-auto flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0A66C2] to-[#378FE9] text-white shadow-[0_14px_28px_-14px_rgba(10,102,194,0.85)]">
          <Icon className="size-5" />
        </span>
        <p className="relative mt-5 text-[11px] font-semibold tracking-[0.14em] text-[#0A66C2] uppercase">
          Next phase
        </p>
        <h1 className="relative mt-2 text-2xl font-semibold tracking-tight text-[#0a1a2f] sm:text-3xl">
          {title}
        </h1>
        <p className="relative mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#5a6b81]">
          {description}
        </p>
        <ul className="relative mx-auto mt-6 max-w-sm space-y-2 text-left">
          {highlights.map((item) => (
            <li
              key={item}
              className="rounded-xl border border-[#0a1a2f]/8 bg-[#f8fafc] px-3.5 py-2.5 text-xs text-[#5a6b81]"
            >
              {item}
            </li>
          ))}
        </ul>
        <Link
          href={routes.dashboard}
          className="relative mt-7 inline-flex items-center gap-2 text-sm font-semibold text-[#0A66C2] hover:text-[#08539e]"
        >
          <ArrowLeft className="size-4" />
          Back to dashboard
        </Link>
      </DashboardPanel>
    </MotionSection>
  );
}
