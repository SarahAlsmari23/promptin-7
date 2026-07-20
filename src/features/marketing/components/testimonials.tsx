"use client";

import { motion } from "framer-motion";
import { Star } from "lucide-react";

import { cn } from "@/lib/cn";
import {
  fadeUp,
  staggerContainer,
  viewportOnce,
} from "@/features/marketing/lib/motion";
import { testimonials } from "@/features/marketing/lib/content";
import { SectionHeading } from "@/features/marketing/components/primitives";

export function Testimonials() {
  return (
    <section id="about" className="relative py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-20 -z-10 mx-auto h-72 max-w-3xl rounded-full bg-[#0A66C2]/8 blur-[130px]"
      />
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <SectionHeading
          eyebrow="Testimonials"
          title="Careers, leveled up"
          description="Real momentum from the people PromptIn is built for."
        />

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="mt-16 grid grid-cols-1 gap-4 lg:grid-cols-3"
        >
          {testimonials.map((testimonial, index) => (
            <motion.figure
              key={testimonial.name}
              variants={fadeUp}
              className={cn(
                "group relative flex flex-col justify-between overflow-hidden rounded-[1.5rem] border border-white/70 bg-white/70 p-7 shadow-[0_1px_0_0_rgba(255,255,255,0.8)_inset,0_30px_70px_-48px_rgba(10,26,47,0.6)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1",
                index === 1 ? "lg:mt-6" : "",
              )}
            >
              <div
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute -top-16 -right-16 h-40 w-40 rounded-full bg-gradient-to-br opacity-15 blur-2xl",
                  testimonial.accent,
                )}
              />
              <div className="relative">
                <div className="flex gap-0.5 text-[#0A66C2]">
                  {Array.from({ length: 5 }).map((_, starIndex) => (
                    <Star key={starIndex} className="size-4 fill-current" />
                  ))}
                </div>
                <blockquote className="mt-5 text-[17px] leading-relaxed text-[#0a1a2f]">
                  &ldquo;{testimonial.quote}&rdquo;
                </blockquote>
              </div>
              <figcaption className="relative mt-8 flex items-center gap-3">
                <span
                  className={cn(
                    "flex size-11 items-center justify-center rounded-full bg-gradient-to-br text-sm font-semibold text-white shadow-[0_10px_24px_-12px_rgba(10,102,194,0.9)]",
                    testimonial.accent,
                  )}
                >
                  {testimonial.initials}
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#0a1a2f]">
                    {testimonial.name}
                  </p>
                  <p className="text-[13px] text-[#5a6b81]">
                    {testimonial.role}
                  </p>
                </div>
              </figcaption>
            </motion.figure>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
