"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { LogOut, Menu, X } from "lucide-react";

import { BrandMark, BrandWordmark } from "@/components/brand/brand-mark";
import { Button } from "@/components/ui/button";
import { routes } from "@/config/routes";
import { logoutAction } from "@/features/auth/actions/auth-actions";
import { SidebarAppFooter } from "@/features/dashboard/components/sidebar-app-footer";
import {
  getDashboardPageMeta,
  isNavItemActive,
  visibleDashboardNavItems,
} from "@/features/dashboard/lib/nav";
import { cn } from "@/lib/cn";

type SidebarNavProps = {
  onNavigate?: () => void;
};

function SidebarNav({ onNavigate }: SidebarNavProps) {
  const pathname = usePathname();

  return (
    <nav className="mt-8 space-y-1" aria-label="Dashboard">
      {visibleDashboardNavItems.map((item) => {
        const active = isNavItemActive(pathname, item);
        const highlight =
          item.label === "Prompt Analyzer" || item.label === "Prompt Library";

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
              active
                ? "bg-gradient-to-b from-[#1f7fd6] to-[#0A66C2] text-white shadow-[0_10px_24px_-12px_rgba(10,102,194,0.9)]"
                : "text-[#5a6b81] hover:bg-[#0a1a2f]/[0.04] hover:text-[#0a1a2f]",
              highlight && "golden-highlight-border",
            )}
          >
            <item.icon className="size-4" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function DemoPlanCard({ role, plan }: { role?: string; plan?: string }) {
  if (!role && !plan) return null;

  return (
    <div className="mb-3 rounded-2xl border border-[#0A66C2]/12 bg-gradient-to-br from-[#0A66C2]/[0.06] to-white px-3 py-2.5">
      {role ? (
        <p className="text-[11px] font-semibold tracking-[0.08em] text-[#0A66C2] uppercase">
          {role}
        </p>
      ) : null}
      {plan ? (
        <p className="mt-0.5 text-xs font-semibold text-[#0a1a2f]">{plan}</p>
      ) : null}
    </div>
  );
}

type DashboardSidebarProps = {
  className?: string;
  onNavigate?: () => void;
  isDemo?: boolean;
  role?: string;
  plan?: string;
};

export function DashboardSidebar({
  className,
  onNavigate,
  isDemo = false,
  role,
  plan,
}: DashboardSidebarProps) {
  return (
    <aside
      className={cn(
        "flex h-full w-[240px] shrink-0 flex-col justify-between border-r border-[#0a1a2f]/8 bg-white/85 p-4 backdrop-blur",
        className,
      )}
    >
      <div>
        <Link
          href={routes.dashboard}
          onClick={onNavigate}
          className="flex items-center gap-2.5 px-2"
        >
          <BrandMark className="size-8" />
          <BrandWordmark className="text-base" />
        </Link>
        <SidebarNav onNavigate={onNavigate} />
      </div>

      <div>
        <SidebarAppFooter />
        {isDemo ? <DemoPlanCard role={role} plan={plan} /> : null}
        <form action={logoutAction}>
          <Button
            type="submit"
            variant="ghost"
            className="w-full justify-start rounded-xl text-[#5a6b81] hover:bg-[#0a1a2f]/[0.04] hover:text-[#0a1a2f]"
          >
            <LogOut className="size-4" />
            Log out
          </Button>
        </form>
      </div>
    </aside>
  );
}

type DashboardTopbarProps = {
  fullName: string;
  email: string;
  avatarUrl?: string | null;
  isDemo?: boolean;
  role?: string;
  plan?: string;
  onOpenMobileNav?: () => void;
};

export function DashboardTopbar({
  fullName,
  email,
  avatarUrl,
  isDemo = false,
  role,
  plan,
  onOpenMobileNav,
}: DashboardTopbarProps) {
  const pathname = usePathname();
  const meta = getDashboardPageMeta(pathname);
  const initials = fullName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const [avatarFailed, setAvatarFailed] = useState(false);
  const avatarRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    setAvatarFailed(false);
  }, [avatarUrl]);

  useEffect(() => {
    // The <img> is server-rendered, so the browser can finish loading (or
    // failing) it before React hydrates and attaches onError — missing that
    // historical event entirely. Catch the already-resolved case here too.
    const img = avatarRef.current;
    if (img && img.complete && img.naturalWidth === 0) {
      setAvatarFailed(true);
    }
  }, [avatarUrl]);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#0a1a2f]/8 bg-white/75 px-4 backdrop-blur-md sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          aria-label="Open navigation"
          onClick={onOpenMobileNav}
          className="flex size-10 items-center justify-center rounded-xl border border-[#0a1a2f]/8 bg-white text-[#5a6b81] transition-colors hover:text-[#0A66C2] md:hidden"
        >
          <Menu className="size-4" />
        </button>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="truncate text-sm font-semibold text-[#0a1a2f]">
              {meta.title}
            </p>
            {isDemo ? (
              <span className="hidden rounded-full border border-[#0A66C2]/15 bg-[#0A66C2]/[0.06] px-2 py-0.5 text-[10px] font-semibold tracking-[0.08em] text-[#0A66C2] uppercase sm:inline-flex">
                Demo Mode
              </span>
            ) : null}
          </div>
          <p className="truncate text-xs text-[#8a97a8]">{meta.description}</p>
        </div>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3">
        {isDemo ? (
          <span className="inline-flex rounded-full border border-[#0A66C2]/15 bg-[#0A66C2]/[0.06] px-2 py-0.5 text-[10px] font-semibold tracking-[0.08em] text-[#0A66C2] uppercase sm:hidden">
            Demo
          </span>
        ) : null}

        <div className="flex items-center gap-2.5 rounded-2xl border border-[#0a1a2f]/8 bg-white px-2.5 py-1.5">
          {avatarUrl && !avatarFailed ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              ref={avatarRef}
              src={avatarUrl}
              alt={fullName}
              className="size-8 rounded-full object-cover"
              onError={() => setAvatarFailed(true)}
            />
          ) : (
            <span className="flex size-8 items-center justify-center rounded-full bg-gradient-to-br from-[#0A66C2] to-[#378FE9] text-xs font-semibold text-white shadow-[0_8px_16px_-10px_rgba(10,102,194,0.9)]">
              {initials || "PI"}
            </span>
          )}
          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-[#0a1a2f]">{fullName}</p>
            <p className="max-w-[180px] truncate text-[11px] text-[#8a97a8]">
              {role && plan ? `${role} · ${plan}` : email}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}

type MobileSidebarProps = {
  open: boolean;
  onClose: () => void;
  isDemo?: boolean;
  role?: string;
  plan?: string;
};

export function MobileSidebar({
  open,
  onClose,
  isDemo = false,
  role,
  plan,
}: MobileSidebarProps) {
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-50 md:hidden">
          <motion.button
            type="button"
            aria-label="Close navigation"
            className="absolute inset-0 bg-[#0a1a2f]/35 backdrop-blur-[2px]"
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            className="absolute inset-y-0 left-0 flex w-[min(280px,88vw)] flex-col bg-white shadow-2xl"
            initial={reduceMotion ? false : { x: -24, opacity: 0.8 }}
            animate={{ x: 0, opacity: 1 }}
            exit={reduceMotion ? undefined : { x: -24, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex items-center justify-between border-b border-[#0a1a2f]/8 px-4 py-3">
              <div className="flex items-center gap-2">
                <BrandMark className="size-8" />
                <BrandWordmark className="text-base" />
              </div>
              <button
                type="button"
                aria-label="Close menu"
                onClick={onClose}
                className="flex size-9 items-center justify-center rounded-xl text-[#5a6b81] hover:bg-[#0a1a2f]/[0.04]"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="flex flex-1 flex-col justify-between p-4">
              <SidebarNav onNavigate={onClose} />
              <div>
                <SidebarAppFooter />
                {isDemo ? <DemoPlanCard role={role} plan={plan} /> : null}
                <form action={logoutAction}>
                  <Button
                    type="submit"
                    variant="ghost"
                    className="w-full justify-start rounded-xl text-[#5a6b81]"
                  >
                    <LogOut className="size-4" />
                    Log out
                  </Button>
                </form>
              </div>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}

export function useMobileNav() {
  const [open, setOpen] = useState(false);
  return {
    open,
    openNav: () => setOpen(true),
    closeNav: () => setOpen(false),
  };
}
