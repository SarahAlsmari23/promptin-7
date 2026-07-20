"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  BriefcaseBusiness,
  GitBranch,
  Layers,
  Sparkles,
  Star,
  Users,
  WandSparkles,
} from "lucide-react";

import { routes } from "@/config/routes";
import { fadeUp, staggerContainer } from "@/features/marketing/lib/motion";
import { CtaButton, Eyebrow } from "@/features/marketing/components/primitives";
import { ProductPreview } from "@/features/marketing/components/product-preview";

const particles = [
  { left: "12%", bottom: "18%", size: 6, delay: 0, duration: 9 },
  { left: "24%", bottom: "8%", size: 4, delay: 2.5, duration: 11 },
  { left: "42%", bottom: "22%", size: 5, delay: 1.2, duration: 10 },
  { left: "62%", bottom: "12%", size: 4, delay: 3.4, duration: 12 },
  { left: "78%", bottom: "24%", size: 6, delay: 0.8, duration: 9.5 },
  { left: "88%", bottom: "10%", size: 3, delay: 2, duration: 13 },
];

const featureChips = [
  { label: "LinkedIn Posts", icon: WandSparkles },
  { label: "LinkedIn Profile", icon: Users },
  { label: "Networking", icon: BriefcaseBusiness },
  { label: "Prompt Score", icon: BarChart3 },
  { label: "AI Consensus", icon: Sparkles },
  { label: "Recruiter View", icon: BriefcaseBusiness },
  { label: "Version History", icon: GitBranch },
  { label: "Prompt Library", icon: Layers },
];

function HeroBackground() {
  const reduceMotion = useReducedMotion();
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (reduceMotion) return;

    const onMove = (event: MouseEvent) => {
      const x = (event.clientX / window.innerWidth - 0.5) * 18;
      const y = (event.clientY / window.innerHeight - 0.5) * 14;
      setOffset({ x, y });
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, [reduceMotion]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      <div className="absolute inset-0 bg-[#f6f8fc]" />
      <div className="promptin-grid-mask absolute inset-x-0 top-0 h-[780px]" />

      <div
        className="promptin-mesh absolute -top-40 left-1/2 h-[640px] w-[900px] rounded-full bg-[radial-gradient(circle_at_30%_30%,rgba(55,143,233,0.35),transparent_60%),radial-gradient(circle_at_70%_40%,rgba(10,102,194,0.3),transparent_55%),radial-gradient(circle_at_50%_80%,rgba(124,192,255,0.28),transparent_60%)] blur-[90px] transition-transform duration-500 ease-out"
        style={{
          transform: `translate3d(calc(-50% + ${offset.x}px), ${offset.y}px, 0)`,
        }}
      />
      <div
        className="promptin-blob absolute top-24 -left-24 h-[360px] w-[360px] rounded-full bg-[#0A66C2]/15 blur-[110px] transition-transform duration-700 ease-out"
        style={{
          transform: `translate3d(${offset.x * -0.4}px, ${offset.y * 0.5}px, 0)`,
        }}
      />
      <div
        className="promptin-blob-alt absolute top-40 -right-20 h-[380px] w-[380px] rounded-full bg-[#7cc0ff]/25 blur-[120px] transition-transform duration-700 ease-out"
        style={{
          transform: `translate3d(${offset.x * 0.5}px, ${offset.y * -0.4}px, 0)`,
        }}
      />
      <div className="absolute top-[58%] left-1/2 h-[420px] w-[min(90%,720px)] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(55,143,233,0.28),transparent_70%)] blur-[70px]" />

      {particles.map((particle, index) => (
        <span
          key={index}
          className="promptin-particle absolute rounded-full bg-[#0A66C2]/40"
          style={{
            left: particle.left,
            bottom: particle.bottom,
            width: particle.size,
            height: particle.size,
            animationDelay: `${particle.delay}s`,
            animationDuration: `${particle.duration}s`,
          }}
        />
      ))}

      <div className="promptin-noise absolute inset-0 opacity-[0.015]" />
    </div>
  );
}

export function Hero() {
  return (
    <section
      id="top"
      className="relative overflow-hidden pt-28 pb-12 sm:pt-36 sm:pb-16"
    >
      <HeroBackground />

      <div className="mx-auto max-w-3xl px-5 text-center sm:px-6">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="flex flex-col items-center"
        >
          <motion.div variants={fadeUp}>
            <Eyebrow>
              <Sparkles className="size-3.5" />
              AI Prompt Engineering for LinkedIn
            </Eyebrow>
          </motion.div>

          <motion.h1
            variants={fadeUp}
            className="mt-6 text-5xl leading-[0.95] font-semibold tracking-[-0.05em] text-balance text-[#0a1a2f] sm:text-6xl lg:text-7xl"
          >
            Write Smarter.
            <br />
            <span className="promptin-shimmer-text">Get Hired Faster.</span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-[#5a6b81]"
          >
            The AI prompt engineering hub built for LinkedIn. Craft, analyze,
            and perfect professional prompts — so every post, profile, and
            message gets you noticed.
          </motion.p>

          <motion.div
            variants={fadeUp}
            className="mt-7 flex flex-wrap items-center justify-center gap-2"
          >
            {featureChips.map((chip) => (
              <span
                key={chip.label}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#0a1a2f]/8 bg-white/75 px-3 py-1.5 text-[12px] font-medium text-[#0a1a2f] shadow-[0_8px_20px_-16px_rgba(10,26,47,0.45)] backdrop-blur transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0A66C2]/25 hover:text-[#0A66C2]"
              >
                <chip.icon className="size-3.5 text-[#0A66C2]" />
                {chip.label}
              </span>
            ))}
          </motion.div>

          <motion.div
            variants={fadeUp}
            className="mt-8 flex flex-col items-center gap-3 sm:flex-row"
          >
            <CtaButton
              href={routes.auth.register}
              className="h-12 px-7 text-base"
            >
              Start free
              <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" />
            </CtaButton>
            <CtaButton
              href="#how-it-works"
              variant="ghost"
              className="h-12 px-7 text-base"
            >
              See how it works
            </CtaButton>
          </motion.div>

          <motion.div
            variants={fadeUp}
            className="mt-7 flex items-center justify-center gap-3 text-sm text-[#5a6b81]"
          >
            <div className="flex -space-x-2.5">
              {["A", "P", "D", "S"].map((initial, index) => (
                <span
                  key={initial}
                  className="flex size-8 items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-[#0A66C2] to-[#378FE9] text-[11px] font-semibold text-white"
                  style={{ zIndex: 10 - index }}
                >
                  {initial}
                </span>
              ))}
            </div>
            <span className="flex items-center gap-1">
              <span className="flex text-[#0A66C2]">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Star key={index} className="size-3.5 fill-current" />
                ))}
              </span>
              Loved by students, graduates &amp; professionals
            </span>
          </motion.div>
        </motion.div>
      </div>

      <div className="relative mx-auto mt-8 max-w-4xl px-5 sm:mt-10 sm:px-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-8 -top-10 bottom-8 -z-10"
        >
          <div className="absolute inset-x-10 top-0 h-40 rounded-full bg-[#378FE9]/30 blur-[70px]" />
          <div className="absolute inset-x-16 top-16 h-56 rounded-[3rem] bg-[#0A66C2]/20 blur-[80px]" />
          <div className="absolute inset-0 rounded-[3rem] bg-gradient-to-b from-[#378FE9]/12 via-transparent to-transparent" />
        </div>
        <ProductPreview />
      </div>
    </section>
  );
}
