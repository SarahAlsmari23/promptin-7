"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { routes } from "@/config/routes";
import { registerAction } from "@/features/auth/actions/auth-actions";
import { AuthDivider } from "@/features/auth/components/auth-divider";
import { GoogleSignInButton } from "@/features/auth/components/google-sign-in-button";
import { PasswordField } from "@/features/auth/components/password-field";

export function RegisterForm() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  return (
    <div>
      <GoogleSignInButton />
      <AuthDivider />

      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          setFieldErrors({});

          startTransition(async () => {
            const result = await registerAction({
              fullName,
              email,
              password,
              confirmPassword,
            });

            if (!result.success) {
              setFieldErrors(result.fieldErrors ?? {});
              toast.error(result.error);
              return;
            }

            toast.success(result.message ?? "Account created");
            router.push(result.redirectTo ?? routes.dashboard);
            router.refresh();
          });
        }}
      >
        <div className="space-y-2">
          <Label htmlFor="fullName">Full name</Label>
          <Input
            id="fullName"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            placeholder="Alex Rivera"
            autoComplete="name"
          />
          {fieldErrors.fullName?.[0] ? (
            <p className="text-xs text-red-500">{fieldErrors.fullName[0]}</p>
          ) : null}
        </div>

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

        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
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
          <Label htmlFor="confirmPassword">Confirm password</Label>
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
          className="h-11 w-full rounded-xl bg-gradient-to-b from-[#1f7fd6] to-[#0A66C2] text-white shadow-[0_12px_28px_-12px_rgba(10,102,194,0.9)]"
        >
          {pending ? <Loader2 className="size-4 animate-spin" /> : null}
          Create account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-[#5a6b81]">
        Already have an account?{" "}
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
