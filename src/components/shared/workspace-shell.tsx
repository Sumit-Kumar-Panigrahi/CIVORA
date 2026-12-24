"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SignOutButton } from "@clerk/nextjs";
import { Bell, LogOut, Menu, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { CivoraLogo } from "@/components/shared/civora-logo";
import { cn } from "@/lib/utils";

export interface WorkspaceNavItem {
  href: string;
  label: string;
  icon?: React.ReactNode;
  active?: boolean;
}

export interface WorkspaceShellProps {
  roleLabel: string;
  institutionName?: string;
  isDemo?: boolean;
  navItems: WorkspaceNavItem[];
  userDisplayName?: string;
  showSignOut?: boolean;
  children: React.ReactNode;
}

/**
 * Shared authenticated workspace shell with responsive sidebar and operational top bar.
 */
export function WorkspaceShell({
  roleLabel,
  institutionName = "Civora Institution",
  isDemo = false,
  navItems,
  userDisplayName = "Campus User",
  showSignOut = false,
  children,
}: WorkspaceShellProps) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = React.useState(false);

  React.useEffect(() => {
    if (!sidebarOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSidebarOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [sidebarOpen]);

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-6">
        <div className="flex items-center justify-between px-1">
          <CivoraLogo size="sm" />
          <button
            type="button"
            className="rounded-md p-1 text-[#52635D] hover:bg-[#F8FAF8] lg:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="rounded-lg border border-[#DCE5E0] bg-[#F8FAF8] px-3 py-2">
          <p className="text-[11px] font-medium uppercase tracking-wider text-[#52635D]">
            {roleLabel} Workspace
          </p>
          <p className="truncate text-xs font-semibold text-[#17231F]">
            {institutionName}
          </p>
        </div>

        <nav className="space-y-1" aria-label="Workspace navigation">
          {navItems.map((item) => {
            const isActive =
              item.active ??
              (item.href === pathname ||
                (item.href.split("/").length > 2 &&
                  pathname?.startsWith(item.href)));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145C45]",
                  isActive
                    ? "bg-[#145C45] text-white"
                    : "text-[#52635D] hover:bg-[#F8FAF8] hover:text-[#17231F]"
                )}
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-[#DCE5E0] pt-3">
        <div>
          <p className="truncate px-2 text-xs font-medium text-[#17231F]">
            {userDisplayName}
          </p>
          <p className="px-2 text-[11px] text-[#52635D]">{roleLabel}</p>
        </div>
        {showSignOut && (
          <SignOutButton redirectUrl="/">
            <button
              type="button"
              className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium text-[#52635D] transition-colors hover:bg-[#F8FAF8] hover:text-[#17231F]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </SignOutButton>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F8FAF8] text-[#17231F]">
      <aside className="hidden w-64 shrink-0 border-r border-[#DCE5E0] bg-white lg:block">
        {sidebarContent}
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#17231F]/40"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 bg-white shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#DCE5E0] bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#DCE5E0] text-[#17231F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145C45] lg:hidden"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              aria-expanded={sidebarOpen}
            >
              <Menu className="h-5 w-5" />
            </button>
            {isDemo && (
              <Badge variant="info">Demo Mode — Synthetic Campus Data</Badge>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Notifications"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#DCE5E0] text-[#52635D] hover:bg-[#F8FAF8] hover:text-[#145C45]"
            >
              <Bell className="h-4 w-4" />
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
