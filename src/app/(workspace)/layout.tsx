import type { ReactNode } from "react";

import { DEMO_USER } from "@/features/auth/demo/constants";
import { getWorkspaceIdentity } from "@/features/auth/lib/session";
import { DashboardShell } from "@/features/dashboard/components/dashboard-shell";

export const dynamic = "force-dynamic";

type WorkspaceLayoutProps = {
  children: ReactNode;
};

export default async function WorkspaceLayout({
  children,
}: WorkspaceLayoutProps) {
  const { user, profile, isDemo } = await getWorkspaceIdentity();

  const fullName =
    profile?.full_name ??
    (user.user_metadata?.full_name as string | undefined) ??
    (user.user_metadata?.name as string | undefined) ??
    user.email?.split("@")[0] ??
    "PromptIn User";

  const email = profile?.email ?? user.email ?? "";
  const avatarUrl =
    profile?.avatar_url ??
    (user.user_metadata?.avatar_url as string | undefined) ??
    (user.user_metadata?.picture as string | undefined) ??
    null;

  const role =
    (user.user_metadata?.role as string | undefined) ??
    (isDemo ? DEMO_USER.role : undefined);

  const plan =
    (user.user_metadata?.plan as string | undefined) ??
    (isDemo ? DEMO_USER.plan : undefined);

  return (
    <DashboardShell
      fullName={fullName}
      email={email}
      avatarUrl={avatarUrl}
      isDemo={isDemo}
      role={role}
      plan={plan}
    >
      {children}
    </DashboardShell>
  );
}
