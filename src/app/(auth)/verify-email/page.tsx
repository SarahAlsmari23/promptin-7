import type { Metadata } from "next";
import { Suspense } from "react";

import { AuthShell } from "@/features/auth/components/auth-shell";
import { VerifyEmailPanel } from "@/features/auth/components/verify-email-panel";

export const metadata: Metadata = {
  title: "Verify email",
  description: "Verify your PromptIn email address.",
};

export default function VerifyEmailPage() {
  return (
    <AuthShell
      title="Check your inbox"
      subtitle="Confirm your email to unlock your PromptIn workspace."
    >
      <Suspense
        fallback={
          <div className="h-40 animate-pulse rounded-2xl bg-[#f6f8fc]" />
        }
      >
        <VerifyEmailPanel />
      </Suspense>
    </AuthShell>
  );
}
