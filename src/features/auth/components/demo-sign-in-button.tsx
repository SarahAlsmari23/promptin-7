"use client";

import { useTransition } from "react";
import { FlaskConical, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { routes } from "@/config/routes";
import { startDemoSessionAction } from "@/features/auth/demo/actions";
import { isDemoAuthEnabled } from "@/features/auth/demo/constants";
import { cn } from "@/lib/cn";

type DemoSignInButtonProps = {
  label?: string;
  className?: string;
};

export function DemoSignInButton({
  label = "Continue with Demo Account",
  className,
}: DemoSignInButtonProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const enabled = isDemoAuthEnabled();

  if (!enabled) {
    return null;
  }

  return (
    <Button
      type="button"
      variant="outline"
      disabled={pending}
      className={cn(
        "h-11 w-full rounded-xl border-[#0A66C2]/20 bg-[#0A66C2]/[0.04] text-[#0A66C2] hover:bg-[#0A66C2]/[0.08] hover:text-[#08539e]",
        className,
      )}
      onClick={() => {
        startTransition(async () => {
          const result = await startDemoSessionAction();

          if (!result.success) {
            toast.error(result.error);
            return;
          }

          toast.success(
            result.message ?? "Welcome to the PromptIn demo workspace.",
          );
          router.push(result.redirectTo ?? routes.dashboard);
          router.refresh();
        });
      }}
    >
      {pending ? (
        <Loader2 className="size-4 animate-spin" />
      ) : (
        <FlaskConical className="size-4" />
      )}
      {label}
    </Button>
  );
}
