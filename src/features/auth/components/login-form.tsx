"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { routes } from "@/config/routes";
import { loginAction } from "@/features/auth/actions/auth-actions";
import { AuthDivider } from "@/features/auth/components/auth-divider";
import { DemoSignInButton } from "@/features/auth/components/demo-sign-in-button";
import { GoogleSignInButton } from "@/features/auth/components/google-sign-in-button";
import { PasswordField } from "@/features/auth/components/password-field";
import { isDemoAuthEnabled } from "@/features/auth/demo/constants";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  const nextPath = searchParams.get("next");
  const afterDemoLogout = searchParams.get("demo_logout") === "1";
  const demoEnabled = isDemoAuthEnabled();

  return (
    <div>
      <GoogleSignInButton />

      {demoEnabled ? (
        <div className="mt-3">
          <DemoSignInButton
            label={
              afterDemoLogout
                ? "Continue as Demo User"
                : "Continue with Demo Account"
            }
          />
        </div>
      ) : null}

      <AuthDivider />

      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          setFieldErrors({});

          startTransition(async () => {
            const result = await loginAction({
              email,
              password,
              rememberMe,
            });

            if (!result.success) {
              setFieldErrors(result.fieldErrors ?? {});
              toast.error(result.error);
              return;
            }

            toast.success(result.message ?? "Signed in");
            router.push(
              nextPath && nextPath.startsWith("/")
                ? nextPath
                : (result.redirectTo ?? routes.dashboard),
            );
            router.refresh();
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
            aria-invalid={Boolean(fieldErrors.email)}
          />
          {fieldErrors.email?.[0] ? (
            <p className="text-xs text-red-500">{fieldErrors.email[0]}</p>
          ) : null}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link
              href={routes.auth.forgotPassword}
              className="text-xs font-medium text-[#0A66C2] hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <PasswordField
            id="password"
            value={password}
            onChange={setPassword}
            error={fieldErrors.password?.[0]}
          />
          {fieldErrors.password?.[0] ? (
            <p className="text-xs text-red-500">{fieldErrors.password[0]}</p>
          ) : null}
        </div>

        <label className="flex items-center gap-2 text-sm text-[#5a6b81]">
          <Checkbox
            checked={rememberMe}
            onChange={(event) => setRememberMe(event.target.checked)}
          />
          Remember me for 30 days
        </label>

        <Button
          type="submit"
          disabled={pending}
          className="h-11 w-full rounded-xl bg-gradient-to-b from-[#1f7fd6] to-[#0A66C2] text-white shadow-[0_12px_28px_-12px_rgba(10,102,194,0.9)] hover:from-[#1a73c7] hover:to-[#0857a5]"
        >
          {pending ? <Loader2 className="size-4 animate-spin" /> : null}
          Sign in
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-[#5a6b81]">
        New to PromptIn?{" "}
        <Link
          href={routes.auth.register}
          className="font-semibold text-[#0A66C2] hover:underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
