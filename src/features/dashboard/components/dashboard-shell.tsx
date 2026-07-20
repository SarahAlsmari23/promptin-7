"use client";

import type { ReactNode } from "react";

import {
  DashboardSidebar,
  DashboardTopbar,
  MobileSidebar,
  useMobileNav,
} from "@/features/dashboard/components/dashboard-chrome";

type DashboardShellProps = {
  children: ReactNode;
  fullName: string;
  email: string;
  avatarUrl?: string | null;
  isDemo?: boolean;
  role?: string;
  plan?: string;
};

export function DashboardShell({
  children,
  fullName,
  email,
  avatarUrl,
  isDemo = false,
  role,
  plan,
}: DashboardShellProps) {
  const { open, openNav, closeNav } = useMobileNav();

  return (
    <div className="flex min-h-screen bg-[#f6f8fc] text-[#0a1a2f]">
      <DashboardSidebar
        className="sticky top-0 hidden h-screen md:flex"
        isDemo={isDemo}
        role={role}
        plan={plan}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardTopbar
          fullName={fullName}
          email={email}
          avatarUrl={avatarUrl}
          isDemo={isDemo}
          role={role}
          plan={plan}
          onOpenMobileNav={openNav}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
      <MobileSidebar
        open={open}
        onClose={closeNav}
        isDemo={isDemo}
        role={role}
        plan={plan}
      />
    </div>
  );
}
