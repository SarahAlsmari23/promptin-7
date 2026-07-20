"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

import {
  fadeUp,
  staggerContainer,
  viewportOnce,
} from "@/features/marketing/lib/motion";
import { steps } from "@/features/marketing/lib/content";
import { SectionHeading } from "@/features/marketing/components/primitives";

export function HowItWorks() {
  return (
    <section id="how-it-works" className="relative py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-28 -z-10 mx-auto h-64 max-w-4xl rounded-full bg-[#378FE9]/10 blur-[130px]"
      />
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <SectionHeading
          eyebrow="How it works"
          title="Five steps from idea to interview"
          description="A calm, guided flow that removes the guesswork of prompt writing."
        />

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="mt-16 grid grid-cols-1 items-stretch gap-3 sm:grid-cols-2 lg:grid-cols-[repeat(5,1fr)]"
        >
          {steps.map((step, index) => (
            <motion.div
              key={step.index}
              variants={fadeUp}
              className="relative flex"
            >
              <div className="group relative flex w-full flex-col rounded-[1.4rem] border border-[#0a1a2f]/6 bg-white/80 p-5 shadow-[0_20px_50px_-40px_rgba(10,26,47,0.6)] backdrop-blur transition-all duration-300 hover:-translate-y-1 hover:border-[#0A66C2]/20 hover:bg-white">
                <div className="flex items-center justify-between">
                  <span className="flex size-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0A66C2] to-[#378FE9] text-white shadow-[0_10px_24px_-12px_rgba(10,102,194,0.9)] transition-transform duration-300 group-hover:scale-105">
                    <step.icon className="size-5" />
                  </span>
                  <span className="text-2xl font-semibold tracking-tight text-[#0a1a2f]/12">
                    {step.index}
                  </span>
                </div>
                <h3 className="mt-5 text-[15px] font-semibold tracking-tight text-[#0a1a2f]">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-[#5a6b81]">
                  {step.description}
                </p>
              </div>

              {index < steps.length - 1 ? (
                <span
                  aria-hidden="true"
                  className="absolute top-1/2 -right-3 z-10 hidden size-6 -translate-y-1/2 items-center justify-center rounded-full border border-[#0a1a2f]/8 bg-white text-[#0A66C2] shadow-sm lg:flex"
                >
                  <ArrowRight className="size-3.5" />
                </span>
              ) : null}
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
