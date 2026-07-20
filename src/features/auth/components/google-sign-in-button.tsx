"use client";

import { useTransition } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { signInWithGoogleAction } from "@/features/auth/actions/auth-actions";
import { cn } from "@/lib/cn";

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-4", className)} aria-hidden>
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.8-5.5 3.8-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.2 14.6 2.2 12 2.2 6.9 2.2 2.8 6.3 2.8 11.4S6.9 20.6 12 20.6c5.2 0 8.6-3.6 8.6-8.7 0-.6-.1-1-.1-1.5H12z"
      />
      <path
        fill="#34A853"
        d="M3.9 7.5 7.1 9.9C8 7.8 9.8 6.4 12 6.4c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.2 14.6 2.2 12 2.2 8.3 2.2 5.1 4.3 3.9 7.5z"
      />
      <path
        fill="#4A90E2"
        d="M12 20.6c2.5 0 4.6-.8 6.1-2.3l-2.9-2.3c-.8.6-1.9 1-3.2 1-2.5 0-4.6-1.7-5.4-4l-3.2 2.5c1.4 2.9 4.4 5.1 8.6 5.1z"
      />
      <path
        fill="#FBBC05"
        d="M6.6 13c-.2-.6-.3-1.2-.3-1.8s.1-1.2.3-1.8L3.4 6.9C2.7 8.2 2.3 9.7 2.3 11.4c0 1.7.4 3.2 1.1 4.5l3.2-2.9z"
      />
    </svg>
  );
}

export function GoogleSignInButton({ className }: { className?: string }) {
  const [pending, startTransition] = useTransition();

  return (
    <Button
      type="button"
      variant="outline"
      disabled={pending}
      className={cn(
        "h-11 w-full rounded-xl border-[#0a1a2f]/10 bg-white text-[#0a1a2f] hover:bg-[#f6f8fc]",
        className,
      )}
      onClick={() => {
        startTransition(async () => {
          try {
            const result = await signInWithGoogleAction();
            if (result && !result.success) {
              toast.error(result.error);
            }
          } catch {
            // redirect() throws; ignore expected navigation
          }
        });
      }}
    >
      {pending ? <Loader2 className="size-4 animate-spin" /> : <GoogleIcon />}
      Continue with Google
    </Button>
  );
}
