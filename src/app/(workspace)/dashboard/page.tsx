import type { Metadata } from "next";

import { routes } from "@/config/routes";
import { DashboardHome } from "@/features/dashboard/components/dashboard-home";
import { requireUser } from "@/features/auth/lib/session";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Your PromptIn workspace overview.",
};

export default async function DashboardPage() {
  const user = await requireUser(routes.auth.login);

  const fullName =
    (user.user_metadata?.full_name as string | undefined) ??
    (user.user_metadata?.name as string | undefined) ??
    user.email?.split("@")[0] ??
    "there";

  const firstName = fullName.split(" ")[0] || "there";
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return <DashboardHome firstName={firstName} greeting={greeting} />;
}
