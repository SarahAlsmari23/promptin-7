"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";

import { routes } from "@/config/routes";
import { CtaButton } from "@/features/marketing/components/primitives";
import { SHOWCASE_SIZE } from "@/features/marketing/components/prompt-library-showcase";
import { scaleIn, viewportOnce } from "@/features/marketing/lib/motion";

export function LibraryPreviewCta() {
  return (
    <section className="relative py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <motion.div
          variants={scaleIn}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="rounded-[2.25rem] border border-[#0a1a2f]/8 bg-white px-6 py-20 text-center shadow-[0_1px_0_0_rgba(255,255,255,0.85)_inset,0_40px_90px_-45px_rgba(10,26,47,0.35)] sm:px-16 sm:py-24"
        >
          <div className="mx-auto max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#0A66C2]/15 bg-[#0A66C2]/[0.06] px-4 py-1.5 text-xs font-semibold tracking-[0.12em] text-[#0A66C2] uppercase">
              Limited Preview
            </span>
            <h2 className="mt-6 text-4xl font-semibold tracking-[-0.035em] text-balance text-[#0a1a2f] sm:text-5xl">
              You&apos;ve explored a preview of PromptIn.
            </h2>

            <span className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-[#28c840]/10 px-3 py-1 text-[13px] font-semibold text-[#1a7f37]">
              <Check className="size-3.5" />
              Previewing {SHOWCASE_SIZE} featured prompts
            </span>

            <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed text-[#5a6b81]">
              Create your free account to unlock hundreds of professionally
              crafted prompts, AI-powered prompt analysis, optimization
              tools, recruiter scoring, prompt history, and many more
              features designed to help you create better prompts faster.
            </p>

            <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <CtaButton
                href={routes.auth.register}
                variant="primary"
                className="h-12 px-8 text-base"
              >
                Get Started
              </CtaButton>
              <CtaButton
                href={routes.auth.login}
                variant="ghost"
                className="h-12 px-8 text-base"
              >
                Login
              </CtaButton>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
