"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { routes } from "@/config/routes";
import { forgotPasswordAction } from "@/features/auth/actions/auth-actions";

export function ForgotPasswordForm() {
  const [pending, startTransition] = useTransition();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  if (sent) {
    return (
      <div className="rounded-2xl border border-[#28c840]/20 bg-[#28c840]/8 p-4 text-sm text-[#1a7f37]">
        If an account exists for <strong>{email}</strong>, a reset link is on
        the way. Check your inbox and spam folder.
        <div className="mt-4">
          <Link
            href={routes.auth.login}
            className="font-semibold text-[#0A66C2] hover:underline"
          >
            Back to sign in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        setFieldErrors({});

        startTransition(async () => {
          const result = await forgotPasswordAction({ email });

          if (!result.success) {
            setFieldErrors(result.fieldErrors ?? {});
            toast.error(result.error);
            return;
          }

          setSent(true);
          toast.success(result.message ?? "Reset link sent");
        });
      }}
    >
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@company.com"
          autoComplete="email"
        />
        {fieldErrors.email?.[0] ? (
          <p className="text-xs text-red-500">{fieldErrors.email[0]}</p>
        ) : null}
      </div>

      <Button
        type="submit"
        disabled={pending}
        className="h-11 w-full rounded-xl bg-gradient-to-b from-[#1f7fd6] to-[#0A66C2] text-white"
      >
        {pending ? <Loader2 className="size-4 animate-spin" /> : null}
        Send reset link
      </Button>

      <p className="text-center text-sm text-[#5a6b81]">
        <Link
          href={routes.auth.login}
          className="font-semibold text-[#0A66C2] hover:underline"
        >
          Back to sign in
        </Link>
      </p>
    </form>
  );
}
