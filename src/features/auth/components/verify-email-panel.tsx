"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Loader2, MailCheck } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { routes } from "@/config/routes";
import { resendVerificationAction } from "@/features/auth/actions/auth-actions";

export function VerifyEmailPanel() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email") ?? "";
  const [pending, startTransition] = useTransition();
  const [sent, setSent] = useState(false);

  return (
    <div className="space-y-5">
      <div className="flex items-start gap-3 rounded-2xl border border-[#0A66C2]/15 bg-[#0A66C2]/5 p-4">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#0A66C2]/10 text-[#0A66C2]">
          <MailCheck className="size-5" />
        </span>
        <div>
          <p className="text-sm font-semibold text-[#0a1a2f]">
            Verify your email
          </p>
          <p className="mt-1 text-sm leading-relaxed text-[#5a6b81]">
            {email
              ? `We sent a verification link to ${email}. Open it to activate your account.`
              : "Check your inbox for a verification link to activate your account."}
          </p>
        </div>
      </div>

      <Button
        type="button"
        disabled={pending || !email || sent}
        variant="outline"
        className="h-11 w-full rounded-xl"
        onClick={() => {
          startTransition(async () => {
            const result = await resendVerificationAction(email);
            if (!result.success) {
              toast.error(result.error);
              return;
            }
            setSent(true);
            toast.success(result.message ?? "Verification email sent");
          });
        }}
      >
        {pending ? <Loader2 className="size-4 animate-spin" /> : null}
        {sent ? "Email resent" : "Resend verification email"}
      </Button>

      <p className="text-center text-sm text-[#5a6b81]">
        Ready to continue?{" "}
        <Link
          href={routes.auth.login}
          className="font-semibold text-[#0A66C2] hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
