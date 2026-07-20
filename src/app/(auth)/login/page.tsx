import type { Metadata } from "next";
import { Suspense } from "react";

import { AuthShell } from "@/features/auth/components/auth-shell";
import { LoginForm } from "@/features/auth/components/login-form";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your PromptIn workspace.",
};

export default function LoginPage() {
  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to continue crafting high-signal LinkedIn prompts."
    >
      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-2xl bg-[#f6f8fc]" />
        }
      >
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
