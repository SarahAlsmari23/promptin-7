"use client";

import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";

import { scaleIn, viewportOnce } from "@/features/marketing/lib/motion";
import { CtaButton } from "@/features/marketing/components/primitives";
import { routes } from "@/config/routes";

export function CallToAction() {
  return (
    <section id="get-started" className="relative py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <motion.div
          variants={scaleIn}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="relative overflow-hidden rounded-[2.25rem] border border-white/10 bg-[#08386b] px-6 py-20 text-center shadow-[0_60px_120px_-45px_rgba(10,102,194,0.8)] sm:px-16 sm:py-24"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
          >
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(55,143,233,0.55),transparent_55%),radial-gradient(circle_at_80%_30%,rgba(10,102,194,0.6),transparent_50%),radial-gradient(circle_at_50%_100%,rgba(124,192,255,0.4),transparent_60%)]" />
            <div className="promptin-mesh absolute -top-20 left-1/3 h-72 w-72 rounded-full bg-[#7cc0ff]/30 blur-[90px]" />
            <div className="promptin-noise absolute inset-0 opacity-[0.04]" />
            <div className="absolute inset-x-0 top-0 h-full [background-image:linear-gradient(to_right,rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.06)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_0%,#000,transparent)] [background-size:52px_52px]" />
          </div>

          <div className="relative mx-auto max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-[0.12em] text-white uppercase backdrop-blur">
              <Sparkles className="size-3.5" />
              Start in seconds
            </span>
            <h2 className="mt-6 text-4xl font-semibold tracking-[-0.035em] text-balance text-white sm:text-6xl">
              Your next opportunity starts with a better prompt
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-white/75">
              Join thousands turning ideas into interviews. Free to begin — no
              credit card required.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <CtaButton
                href={routes.auth.register}
                variant="light"
                className="h-12 px-8 text-base"
              >
                Get started free
                <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" />
              </CtaButton>
              <CtaButton
                href="#features"
                variant="ghost"
                className="h-12 border-white/25 bg-white/10 px-8 text-base text-white backdrop-blur hover:border-white/40 hover:bg-white/15 hover:text-white"
              >
                Explore features
              </CtaButton>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
