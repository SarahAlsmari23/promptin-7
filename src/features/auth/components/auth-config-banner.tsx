"use client";

import { AlertTriangle } from "lucide-react";

import { getAuthConfigStatus } from "@/config/auth-config";

export function AuthConfigBanner() {
  const status = getAuthConfigStatus();

  if (status.isConfigured) {
    return null;
  }

  return (
    <div className="mb-5 rounded-2xl border border-amber-300/60 bg-amber-50/90 p-4 text-left shadow-[0_12px_30px_-24px_rgba(180,120,20,0.55)]">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
          <AlertTriangle className="size-4" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-amber-950">
            Authentication is not configured
          </p>
          <p className="mt-1 text-[13px] leading-relaxed text-amber-900/80">
            Create a{" "}
            <code className="rounded bg-amber-100 px-1.5 py-0.5 text-[12px]">
              .env.local
            </code>{" "}
            file from{" "}
            <code className="rounded bg-amber-100 px-1.5 py-0.5 text-[12px]">
              .env.example
            </code>{" "}
            and add the missing values, then restart the dev server.
          </p>
          <ul className="mt-3 space-y-1.5">
            {status.missing.map((key) => (
              <li
                key={key}
                className="rounded-lg bg-white/70 px-3 py-2 font-mono text-[12px] text-amber-950"
              >
                {key}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[12px] leading-relaxed text-amber-900/75">
            Also enable Email + Google providers in Supabase Auth and set the
            callback URL to{" "}
            <code className="rounded bg-amber-100 px-1.5 py-0.5">
              http://localhost:3000/auth/callback
            </code>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
