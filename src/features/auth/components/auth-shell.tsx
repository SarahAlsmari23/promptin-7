"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, ShieldCheck, Sparkles } from "lucide-react";

import { BrandMark, BrandWordmark } from "@/components/brand/brand-mark";
import { routes } from "@/config/routes";
import { AuthConfigBanner } from "@/features/auth/components/auth-config-banner";

type AuthShellProps = {
  children: ReactNode;
  title: string;
  subtitle: string;
};

export function AuthShell({ children, title, subtitle }: AuthShellProps) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f6f8fc] text-[#0a1a2f]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="promptin-grid-mask absolute inset-0" />
        <div className="promptin-mesh absolute -top-40 left-1/4 h-[520px] w-[520px] rounded-full bg-[#378FE9]/25 blur-[120px]" />
        <div className="promptin-blob absolute right-0 bottom-0 h-[420px] w-[420px] rounded-full bg-[#0A66C2]/18 blur-[110px]" />
      </div>

      <div className="relative mx-auto grid min-h-screen max-w-6xl grid-cols-1 lg:grid-cols-2">
        <section className="hidden flex-col justify-between p-10 lg:flex lg:p-14">
          <Link href={routes.home} className="inline-flex items-center gap-2.5">
            <BrandMark />
            <BrandWordmark />
          </Link>

          <div className="max-w-md">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-[#0A66C2]/15 bg-white/70 px-3 py-1.5 text-xs font-semibold tracking-[0.12em] text-[#0A66C2] uppercase backdrop-blur">
                <Sparkles className="size-3.5" />
                Secure workspace
              </span>
              <h1 className="mt-6 text-4xl font-semibold tracking-[-0.04em] text-balance lg:text-5xl">
                Write smarter prompts.
                <span className="block text-[#0A66C2]">Get hired faster.</span>
              </h1>
              <p className="mt-4 text-lg leading-relaxed text-[#5a6b81]">
                Sign in to your PromptIn workspace — guided prompt engineering,
                AI consensus scoring, and a recruiter-ready workflow.
              </p>
            </motion.div>

            <div className="mt-10 space-y-3">
              {[
                "Encrypted sessions with Supabase Auth",
                "Google OAuth and email verification",
                "Profiles provisioned automatically",
              ].map((item, index) => (
                <motion.div
                  key={item}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.15 + index * 0.08, duration: 0.45 }}
                  className="flex items-center gap-3 rounded-2xl border border-white/70 bg-white/70 px-4 py-3 shadow-[0_16px_40px_-28px_rgba(10,26,47,0.45)] backdrop-blur"
                >
                  <span className="flex size-9 items-center justify-center rounded-xl bg-[#0A66C2]/10 text-[#0A66C2]">
                    <ShieldCheck className="size-4" />
                  </span>
                  <span className="text-sm font-medium text-[#0a1a2f]">
                    {item}
                  </span>
                </motion.div>
              ))}
            </div>
          </div>

          <p className="text-sm text-[#8a97a8]">
            Protected by enterprise-grade authentication.
          </p>
        </section>

        <section className="flex items-center justify-center px-5 py-10 sm:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-md"
          >
            <div className="mb-6 flex items-center justify-between lg:hidden">
              <Link
                href={routes.home}
                className="inline-flex items-center gap-2"
              >
                <BrandMark className="size-8" />
                <BrandWordmark className="text-base" />
              </Link>
              <Link
                href={routes.home}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5a6b81]"
              >
                <ArrowLeft className="size-4" />
                Home
              </Link>
            </div>

            <div className="rounded-[1.75rem] border border-white/80 bg-white/80 p-6 shadow-[0_1px_0_0_rgba(255,255,255,0.85)_inset,0_40px_80px_-40px_rgba(10,26,47,0.45)] backdrop-blur-xl sm:p-8">
              <AuthConfigBanner />
              <div className="mb-7">
                <h2 className="text-2xl font-semibold tracking-tight text-[#0a1a2f]">
                  {title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#5a6b81]">
                  {subtitle}
                </p>
              </div>
              {children}
            </div>
          </motion.div>
        </section>
      </div>
    </div>
  );
}
