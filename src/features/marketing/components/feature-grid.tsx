"use client";

import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/cn";
import {
  fadeUp,
  staggerContainer,
  viewportOnce,
} from "@/features/marketing/lib/motion";
import { featureMeta } from "@/features/marketing/lib/content";
import { SectionHeading } from "@/features/marketing/components/primitives";

function BentoCard({
  icon: Icon,
  title,
  description,
  className,
  children,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <motion.article
      variants={fadeUp}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-[1.5rem] border border-[#0a1a2f]/6 bg-white p-6 shadow-[0_1px_0_0_rgba(255,255,255,0.7)_inset,0_24px_60px_-42px_rgba(10,26,47,0.55)] transition-all duration-300 hover:-translate-y-1 hover:border-[#0A66C2]/20 hover:shadow-[0_1px_0_0_rgba(255,255,255,0.8)_inset,0_34px_70px_-40px_rgba(10,102,194,0.5)]",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-20 h-48 w-48 rounded-full bg-[#378FE9]/10 opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100"
      />
      <div className="flex items-center gap-3">
        <span className="flex size-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0A66C2] to-[#378FE9] text-white shadow-[0_10px_24px_-12px_rgba(10,102,194,0.9)] transition-transform duration-300 group-hover:scale-105">
          <Icon className="size-5" />
        </span>
        <h3 className="text-lg font-semibold tracking-tight text-[#0a1a2f]">
          {title}
        </h3>
      </div>
      <p className="mt-3 max-w-md text-[15px] leading-relaxed text-[#5a6b81]">
        {description}
      </p>
      {children}
    </motion.article>
  );
}

export function FeatureGrid() {
  return (
    <section id="features" className="relative py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <SectionHeading
          eyebrow="Features"
          title="A complete toolkit, beautifully connected"
          description="Every tool you need to go from blank page to standout profile — designed to feel effortless."
        />

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="mt-16 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:auto-rows-[minmax(11rem,auto)] lg:grid-cols-4"
        >
          <BentoCard
            {...featureMeta.wizard}
            className="sm:col-span-2 lg:col-span-2 lg:row-span-2"
          >
            <div className="mt-auto space-y-2 pt-6">
              {["Graduation Post", "University of Hail", "Recruiters"].map(
                (row) => (
                  <div
                    key={row}
                    className="flex items-center justify-between rounded-xl border border-[#0a1a2f]/6 bg-[#fbfcfe] px-3 py-2 text-[13px] font-medium text-[#0a1a2f]"
                  >
                    {row}
                    <span className="size-1.5 rounded-full bg-[#28c840]" />
                  </div>
                ),
              )}
              <div className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#1f7fd6] to-[#0A66C2] py-2 text-[13px] font-semibold text-white shadow-[0_10px_24px_-14px_rgba(10,102,194,0.9)]">
                Generate Prompt
              </div>
            </div>
          </BentoCard>

          <BentoCard
            {...featureMeta.analyzer}
            className="lg:col-span-2 lg:row-span-1"
          >
            <div className="mt-auto space-y-2 pt-6">
              {[
                { label: "Clarity", value: "92%", width: "92%" },
                { label: "Tone", value: "88%", width: "88%" },
              ].map((bar) => (
                <div key={bar.label} className="flex items-center gap-3">
                  <span className="w-14 text-[12px] font-medium text-[#8a97a8]">
                    {bar.label}
                  </span>
                  <span className="h-2 flex-1 overflow-hidden rounded-full bg-[#eef2f7]">
                    <motion.span
                      initial={{ width: 0 }}
                      whileInView={{ width: bar.width }}
                      viewport={{ once: true, amount: 0.8 }}
                      transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
                      className="block h-full rounded-full bg-gradient-to-r from-[#0A66C2] to-[#378FE9]"
                    />
                  </span>
                  <span className="w-10 text-right text-[12px] font-semibold text-[#0a1a2f]">
                    {bar.value}
                  </span>
                </div>
              ))}
            </div>
          </BentoCard>

          <BentoCard {...featureMeta.score}>
            <p className="mt-auto pt-4 text-5xl font-semibold tracking-tight text-[#0a1a2f]">
              94
              <span className="ml-1 text-base font-medium text-[#8a97a8]">
                /100
              </span>
            </p>
          </BentoCard>

          <BentoCard {...featureMeta.recruiter}>
            <div className="mt-auto pt-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#28c840]/10 px-3 py-1 text-[13px] font-semibold text-[#1a7f37]">
                <span className="size-1.5 rounded-full bg-[#28c840]" />
                Excellent
              </span>
            </div>
          </BentoCard>

          <BentoCard {...featureMeta.history} className="lg:col-span-2">
            <div className="mt-auto flex items-center gap-2 pt-6">
              {["v1", "v2", "v3", "v4"].map((version, index) => (
                <div key={version} className="flex items-center gap-2">
                  <span
                    className={cn(
                      "flex size-8 items-center justify-center rounded-lg text-[11px] font-semibold",
                      index === 3
                        ? "bg-[#0A66C2] text-white"
                        : "bg-[#eef2f7] text-[#5a6b81]",
                    )}
                  >
                    {version}
                  </span>
                  {index < 3 ? (
                    <span className="h-px w-4 bg-[#d7e0ea]" />
                  ) : null}
                </div>
              ))}
            </div>
          </BentoCard>

          <BentoCard {...featureMeta.library} className="lg:col-span-2">
            <div className="mt-auto flex flex-wrap gap-2 pt-6">
              {["Posts", "Profiles", "Outreach", "Cover Letters", "Bios"].map(
                (tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-[#0a1a2f]/8 bg-[#fbfcfe] px-3 py-1 text-[12px] font-medium text-[#5a6b81]"
                  >
                    {tag}
                  </span>
                ),
              )}
            </div>
          </BentoCard>
        </motion.div>
      </div>
    </section>
  );
}
