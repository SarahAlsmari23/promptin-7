"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Menu, X } from "lucide-react";

import { cn } from "@/lib/cn";
import { routes } from "@/config/routes";
import {
  BrandMark,
  BrandWordmark,
} from "@/features/marketing/components/brand-mark";
import { CtaButton } from "@/features/marketing/components/primitives";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.header
      initial={reduceMotion ? false : { y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-3.5"
    >
      <nav
        aria-label="Main"
        className={cn(
          "flex h-14 w-full max-w-5xl items-center justify-between rounded-2xl border px-3 pr-3 pl-4 transition-all duration-300",
          scrolled
            ? "border-[#0a1a2f]/8 bg-white/75 shadow-[0_10px_36px_-18px_rgba(10,26,47,0.3)] backdrop-blur-xl"
            : "border-white/40 bg-white/45 backdrop-blur-md",
        )}
      >
        <Link href="#top" className="flex items-center gap-2.5">
          <BrandMark className="size-8" />
          <BrandWordmark className="text-base" />
        </Link>

        <div className="hidden items-center gap-1.5 md:flex">
          <Link
            href={routes.auth.login}
            className="rounded-lg px-3.5 py-2 text-sm font-semibold text-[#0a1a2f] transition-colors hover:text-[#0A66C2]"
          >
            Login
          </Link>
          <CtaButton
            href={routes.auth.register}
            className="h-9 rounded-xl px-4"
          >
            Get Started
          </CtaButton>
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          className="flex size-9 items-center justify-center rounded-xl border border-[#0a1a2f]/10 bg-white/70 text-[#0a1a2f] md:hidden"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </nav>

      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-x-4 top-[68px] rounded-2xl border border-[#0a1a2f]/8 bg-white/95 p-3 shadow-[0_24px_60px_-24px_rgba(10,26,47,0.35)] backdrop-blur-xl md:hidden"
          >
            <div className="flex flex-col gap-2">
              <Link
                href={routes.auth.login}
                onClick={() => setOpen(false)}
                className="rounded-xl px-4 py-3 text-base font-semibold text-[#0a1a2f]"
              >
                Login
              </Link>
              <CtaButton
                href={routes.auth.register}
                onClick={() => setOpen(false)}
                className="w-full"
              >
                Get Started
              </CtaButton>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.header>
  );
}
