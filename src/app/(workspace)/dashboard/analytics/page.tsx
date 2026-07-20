import type { Metadata } from "next";

import { AnalyticsPage } from "@/features/analytics";

export const metadata: Metadata = {
  title: "Analytics",
  description:
    "Track Prompt Score, recruiter readiness, consensus, and AI coaching insights.",
};

export default function AnalyticsRoutePage() {
  return <AnalyticsPage />;
}
