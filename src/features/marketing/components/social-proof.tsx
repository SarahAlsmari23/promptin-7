"use client";

import { motion } from "framer-motion";

import {
  fadeUp,
  staggerContainer,
  viewportOnce,
} from "@/features/marketing/lib/motion";
import { audiences, logos, stats } from "@/features/marketing/lib/content";

export function SocialProof() {
  return (
    <section className="relative py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <motion.p
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="text-center text-sm font-medium text-[#8a97a8]"
        >
          Trusted by students, graduates, professionals, and recruiters
        </motion.p>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="mt-6 flex flex-wrap items-center justify-center gap-2.5"
        >
          {audiences.map((audience) => (
            <motion.div
              key={audience.label}
              variants={fadeUp}
              className="group flex items-center gap-2 rounded-full border border-[#0a1a2f]/8 bg-white/80 px-4 py-2 shadow-[0_10px_30px_-22px_rgba(10,26,47,0.5)] backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:border-[#0A66C2]/25"
            >
              <span className="flex size-7 items-center justify-center rounded-full bg-gradient-to-br from-[#0A66C2]/12 to-[#378FE9]/12 text-[#0A66C2]">
                <audience.icon className="size-4" />
              </span>
              <span className="text-sm font-semibold text-[#0a1a2f]">
                {audience.label}
              </span>
            </motion.div>
          ))}
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-[#0a1a2f]/8 bg-[#0a1a2f]/6 shadow-[0_30px_70px_-45px_rgba(10,26,47,0.5)] lg:grid-cols-4"
        >
          {stats.map((stat) => (
            <motion.div
              key={stat.label}
              variants={fadeUp}
              className="bg-white/90 px-6 py-8 text-center backdrop-blur"
            >
              <p className="bg-gradient-to-b from-[#0a1a2f] to-[#0A66C2] bg-clip-text text-4xl font-semibold tracking-tight text-transparent sm:text-5xl">
                {stat.value}
              </p>
              <p className="mt-2 text-sm text-[#5a6b81]">{stat.label}</p>
            </motion.div>
          ))}
        </motion.div>

        <div className="relative mt-14 overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_12%,#000_88%,transparent)]">
          <div className="promptin-marquee flex w-max items-center gap-12">
            {[...logos, ...logos].map((logo, index) => (
              <span
                key={`${logo}-${index}`}
                className="text-lg font-semibold whitespace-nowrap text-[#0a1a2f]/25"
              >
                {logo}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
