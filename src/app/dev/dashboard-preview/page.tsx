import { notFound } from "next/navigation";

import { DashboardShell } from "@/features/dashboard/components/dashboard-shell";
import { DashboardHome } from "@/features/dashboard/components/dashboard-home";

export const metadata = {
  title: "Dashboard Preview",
  robots: { index: false, follow: false },
};

export default function DashboardPreviewPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return (
    <DashboardShell
      fullName="Alex Rivera"
      email="alex@promptin.app"
      avatarUrl={null}
    >
      <DashboardHome firstName="Alex" greeting="Good afternoon" />
    </DashboardShell>
  );
}
