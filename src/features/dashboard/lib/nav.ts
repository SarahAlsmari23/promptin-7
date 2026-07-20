import {
  FileText,
  LayoutDashboard,
  Library,
  ScanSearch,
  Settings,
  WandSparkles,
  type LucideIcon,
} from "lucide-react";

import { routes } from "@/config/routes";

export type DashboardNavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
};

export const dashboardNavItems: DashboardNavItem[] = [
  {
    href: routes.dashboard,
    label: "Dashboard",
    icon: LayoutDashboard,
    exact: true,
  },
  { href: routes.studio, label: "Prompt Studio", icon: WandSparkles },
  { href: routes.analyzer, label: "Prompt Analyzer", icon: ScanSearch },
  { href: routes.library, label: "Prompt Library", icon: Library },
  { href: routes.prompts, label: "My Prompts", icon: FileText },
  { href: routes.settings, label: "Settings", icon: Settings },
];

/**
 * Items actually rendered in the sidebar. Settings stays in
 * `dashboardNavItems` (so its route/page-meta keep working when visited
 * directly) but is filtered out of the visible nav — hidden from the UI,
 * not deleted.
 */
export const visibleDashboardNavItems: DashboardNavItem[] =
  dashboardNavItems.filter((item) => item.href !== routes.settings);

export function isNavItemActive(pathname: string, item: DashboardNavItem) {
  if (item.exact) {
    return pathname === item.href;
  }

  if (item.href === routes.studio) {
    return (
      pathname === routes.studio || pathname.startsWith(`${routes.studio}/`)
    );
  }

  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

export function getDashboardPageMeta(pathname: string) {
  const match = dashboardNavItems.find((item) =>
    isNavItemActive(pathname, item),
  );

  if (!match) {
    if (pathname.includes("dashboard")) {
      return {
        title: "Dashboard",
        description: "Overview of your LinkedIn prompt workspace",
      };
    }

    return {
      title: "Workspace",
      description: "PromptIn dashboard",
    };
  }

  const descriptions: Record<string, string> = {
    [routes.dashboard]: "Overview of your LinkedIn prompt workspace",
    [routes.studio]: "Guided interview for recruiter-ready prompts",
    [routes.studioPreview]: "Structured prompt ready for AI generation",
    [routes.analyzer]: "Score and refine existing prompts",
    [routes.library]: "Discover and reuse PromptIn’s curated prompts",
    [routes.prompts]: "Browse and manage saved prompts",
    [routes.settings]: "Account, preferences, and workspace",
  };

  if (pathname.startsWith(routes.studioPreview)) {
    return {
      title: "Prompt Preview",
      description: descriptions[routes.studioPreview],
    };
  }

  return {
    title: match.label,
    description: descriptions[match.href] ?? "PromptIn dashboard",
  };
}
