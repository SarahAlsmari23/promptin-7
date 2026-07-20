import type { Metadata } from "next";

import { AuthShell } from "@/features/auth/components/auth-shell";
import { ResetPasswordForm } from "@/features/auth/components/reset-password-form";

export const metadata: Metadata = {
  title: "Set new password",
  description: "Choose a new password for your PromptIn account.",
};

export default function ResetPasswordPage() {
  return (
    <AuthShell
      title="Choose a new password"
      subtitle="Use a strong password you haven’t used elsewhere."
    >
      <ResetPasswordForm />
    </AuthShell>
  );
}
