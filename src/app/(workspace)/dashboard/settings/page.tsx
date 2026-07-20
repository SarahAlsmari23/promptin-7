import type { Metadata } from "next";

import { AnalyticsSettingsPanel } from "@/features/analytics";
import { ComingSoonPage } from "@/features/dashboard/components/coming-soon-page";
import { DashboardPanel } from "@/features/dashboard/components/section/dashboard-panel";
import { MotionSection } from "@/features/dashboard/components/section/motion-section";
import { DEMO_USER } from "@/features/auth/demo/constants";
import { hasDemoSession } from "@/features/auth/demo/session";

export const metadata: Metadata = {
  title: "Settings",
  description: "Manage your PromptIn account and preferences.",
};

export default async function SettingsPage() {
  const demo = await hasDemoSession();

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
      {demo ? (
        <MotionSection>
          <DashboardPanel className="border-[#0A66C2]/15 bg-gradient-to-br from-[#0A66C2]/[0.05] to-white">
            <p className="text-[11px] font-semibold tracking-[0.12em] text-[#0A66C2] uppercase">
              Demo account
            </p>
            <h2 className="mt-2 text-lg font-semibold tracking-tight text-[#0a1a2f]">
              {DEMO_USER.fullName}
            </h2>
            <p className="mt-1 text-sm text-[#5a6b81]">
              {DEMO_USER.email} · {DEMO_USER.role} · {DEMO_USER.plan}
            </p>
            <p className="mt-4 rounded-xl border border-[#0a1a2f]/8 bg-white/80 px-3.5 py-3 text-xs leading-relaxed text-[#5a6b81]">
              You are currently using a local development demo account. Data is
              not connected to Supabase yet.
            </p>
          </DashboardPanel>
        </MotionSection>
      ) : null}

      <MotionSection delay={0.04}>
        <AnalyticsSettingsPanel />
      </MotionSection>

      <ComingSoonPage
        title="More settings"
        description="Profile, notification preferences, and workspace defaults will expand here without changing auth flows."
        icon="settings"
        highlights={[
          "Profile and avatar management",
          "Default tone and language preferences",
          "Connected account status",
        ]}
      />
    </div>
  );
}
