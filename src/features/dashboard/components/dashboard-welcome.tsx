"use client";

import { DashboardPanel } from "@/features/dashboard/components/section/dashboard-panel";
import { cn } from "@/lib/cn";

type DashboardWelcomeProps = {
  firstName: string;
  greeting: string;
  className?: string;
};

export function DashboardWelcome({
  firstName,
  greeting,
  className,
}: DashboardWelcomeProps) {
  return (
    <DashboardPanel
      className={cn(
        "relative overflow-hidden bg-gradient-to-r from-white to-[#f3f8fd]",
        className,
      )}
      padding="sm"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-10 right-0 size-32 rounded-full bg-[#378FE9]/10 blur-2xl"
      />
      <div className="relative px-1 py-1 sm:px-2 sm:py-1.5">
        <h1 className="text-xl font-semibold tracking-tight text-[#0a1a2f] sm:text-2xl">
          {greeting}, {firstName}.
        </h1>
        <p className="mt-1 text-sm text-[#5a6b81]">
          Continue building recruiter-ready prompts.
        </p>
      </div>
    </DashboardPanel>
  );
}

/** @deprecated Prefer DashboardWelcome */
export const WelcomeSection = DashboardWelcome;
