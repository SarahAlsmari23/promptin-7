"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { routes } from "@/config/routes";
import { resetPasswordAction } from "@/features/auth/actions/auth-actions";
import { PasswordField } from "@/features/auth/components/password-field";

export function ResetPasswordForm() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        setFieldErrors({});

        startTransition(async () => {
          const result = await resetPasswordAction({
            password,
            confirmPassword,
          });

          if (!result.success) {
            setFieldErrors(result.fieldErrors ?? {});
            toast.error(result.error);
            return;
          }

          toast.success(result.message ?? "Password updated");
          router.push(result.redirectTo ?? routes.auth.login);
        });
      }}
    >
      <div className="space-y-2">
        <Label htmlFor="password">New password</Label>
        <PasswordField
          id="password"
          value={password}
          onChange={setPassword}
          autoComplete="new-password"
          error={fieldErrors.password?.[0]}
        />
        {fieldErrors.password?.[0] ? (
          <p className="text-xs text-red-500">{fieldErrors.password[0]}</p>
        ) : null}
      </div>

      <div className="space-y-2">
        <Label htmlFor="confirmPassword">Confirm new password</Label>
        <PasswordField
          id="confirmPassword"
          value={confirmPassword}
          onChange={setConfirmPassword}
          autoComplete="new-password"
          error={fieldErrors.confirmPassword?.[0]}
        />
        {fieldErrors.confirmPassword?.[0] ? (
          <p className="text-xs text-red-500">
            {fieldErrors.confirmPassword[0]}
          </p>
        ) : null}
      </div>

      <Button
        type="submit"
        disabled={pending}
        className="h-11 w-full rounded-xl bg-gradient-to-b from-[#1f7fd6] to-[#0A66C2] text-white"
      >
        {pending ? <Loader2 className="size-4 animate-spin" /> : null}
        Update password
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
