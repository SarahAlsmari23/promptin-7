"use client";

import { DashboardKpiGrid } from "@/features/dashboard/components/dashboard-kpi-card";
import { DashboardWelcome } from "@/features/dashboard/components/dashboard-welcome";
import { PromptStudioCard } from "@/features/dashboard/components/prompt-studio-card";
import { QuickActions } from "@/features/dashboard/components/quick-actions";
import { QuickInsights } from "@/features/dashboard/components/quick-insights";
import { RecentActivity } from "@/features/dashboard/components/recent-activity";
import { RecentGenerations } from "@/features/dashboard/components/recent-generations";
import { MotionSection } from "@/features/dashboard/components/section/motion-section";
import { useLocalDashboardData } from "@/features/dashboard/hooks/use-local-dashboard-data";
import {
  mockContinueSession,
  mockDashboardKpis,
  mockQuickActions,
} from "@/features/dashboard/lib/mock-data";

type DashboardHomeProps = {
  firstName: string;
  greeting: string;
};

export function DashboardHome({ firstName, greeting }: DashboardHomeProps) {
  const {
    continueSession,
    recentGenerations,
    recentActivity,
    savedCount,
    favoriteCount,
    hasLocal,
  } = useLocalDashboardData();

  const kpis = mockDashboardKpis.map((item) =>
    item.id === "saved"
      ? {
          ...item,
          value: String(savedCount),
          trend: hasLocal ? "Synced to your account" : item.trend,
        }
      : item,
  );

  const quickActions = mockQuickActions.map((action) =>
    action.id === "prompts"
      ? {
          ...action,
          metaPrimary: `${savedCount} saved`,
          metaSecondary: `${favoriteCount} favorite${favoriteCount === 1 ? "" : "s"}`,
        }
      : action,
  );

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 lg:gap-5">
      <MotionSection delay={0}>
        <DashboardWelcome firstName={firstName} greeting={greeting} />
      </MotionSection>

      <MotionSection delay={0.04}>
        <DashboardKpiGrid items={kpis} />
      </MotionSection>

      <MotionSection delay={0.08}>
        <PromptStudioCard session={continueSession ?? mockContinueSession} />
      </MotionSection>

      <div className="grid gap-4 lg:grid-cols-5 lg:gap-5">
        <MotionSection delay={0.16} className="lg:col-span-3">
          <RecentActivity items={recentActivity} className="h-full" />
        </MotionSection>
        <MotionSection delay={0.18} className="lg:col-span-2">
          <QuickInsights />
        </MotionSection>
      </div>

      <MotionSection delay={0.2}>
        <QuickActions actions={quickActions} />
      </MotionSection>

      <MotionSection delay={0.22}>
        <RecentGenerations items={recentGenerations} />
      </MotionSection>
    </div>
  );
}
