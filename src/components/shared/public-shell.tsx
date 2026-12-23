"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CivoraLogo } from "@/components/shared/civora-logo";
import { cn } from "@/lib/utils";

const PUBLIC_NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/features", label: "Features" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/campus-directory", label: "Campus Directory" },
  { href: "/contact", label: "Contact" },
];

export interface PublicShellProps {
  children: React.ReactNode;
}

/**
 * Shared public website header and institutional footer shell.
 */
export function PublicShell({ children }: PublicShellProps) {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const pathname = usePathname() ?? "/";

  React.useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAF8] text-[#17231F]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-[#145C45] focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-white focus:outline-none"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-40 border-b border-[#DCE5E0] bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145C45]"
          >
            <CivoraLogo />
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 lg:flex"
          >
            {PUBLIC_NAV_LINKS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-md px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145C45]",
                    active
                      ? "bg-[#145C45]/10 text-[#145C45]"
                      : "text-[#52635D] hover:bg-[#F8FAF8] hover:text-[#145C45]"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center gap-2.5 lg:flex">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/login">Login</Link>
            </Button>
            <Button variant="primary" size="sm" asChild>
              <Link href="/register">Get Started</Link>
            </Button>
          </div>

          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#DCE5E0] text-[#17231F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145C45] lg:hidden"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="border-t border-[#DCE5E0] bg-white px-4 py-4 lg:hidden">
            <nav className="flex flex-col gap-1.5" aria-label="Mobile navigation">
              {PUBLIC_NAV_LINKS.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "rounded-md px-3 py-2 text-sm font-medium transition-colors",
                      active
                        ? "bg-[#145C45]/10 text-[#145C45]"
                        : "text-[#17231F] hover:bg-[#F8FAF8]"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <div className="mt-2 flex gap-2 border-t border-[#DCE5E0] pt-3">
                <Button variant="outline" size="sm" className="flex-1" asChild>
                  <Link href="/login" onClick={() => setMobileOpen(false)}>
                    Login
                  </Link>
                </Button>
                <Button variant="primary" size="sm" className="flex-1" asChild>
                  <Link href="/register" onClick={() => setMobileOpen(false)}>
                    Get Started
                  </Link>
                </Button>
              </div>
            </nav>
          </div>
        )}
      </header>

      <main id="main-content" className="flex-1">
        {children}
      </main>

      <footer className="border-t border-[#DCE5E0] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-3 sm:col-span-2 lg:col-span-1">
              <CivoraLogo showTagline size="sm" />
              <p className="text-sm leading-relaxed text-[#52635D]">
                A smarter way to manage, maintain and optimise your campus.
              </p>
              <p className="text-xs text-[#52635D]">
                Pure software-based campus operations platform aligned with PS-01.
              </p>
            </div>

            <div className="space-y-3">
              <h2 className="font-display text-xs font-semibold uppercase tracking-wider text-[#17231F]">
                Platform
              </h2>
              <ul className="space-y-2 text-sm text-[#52635D]">
                <li>
                  <Link href="/features" className="hover:text-[#145C45]">
                    Features
                  </Link>
                </li>
                <li>
                  <Link href="/how-it-works" className="hover:text-[#145C45]">
                    How It Works
                  </Link>
                </li>
                <li>
                  <Link href="/campus-directory" className="hover:text-[#145C45]">
                    Campus Directory
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h2 className="font-display text-xs font-semibold uppercase tracking-wider text-[#17231F]">
                Institution
              </h2>
              <ul className="space-y-2 text-sm text-[#52635D]">
                <li>
                  <Link href="/about" className="hover:text-[#145C45]">
                    About Civora
                  </Link>
                </li>
                <li>
                  <Link href="/about#governance" className="hover:text-[#145C45]">
                    Governance &amp; Privacy
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-[#145C45]">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h2 className="font-display text-xs font-semibold uppercase tracking-wider text-[#17231F]">
                Access
              </h2>
              <ul className="space-y-2 text-sm text-[#52635D]">
                <li>
                  <Link href="/login" className="hover:text-[#145C45]">
                    Sign In
                  </Link>
                </li>
                <li>
                  <Link href="/register" className="hover:text-[#145C45]">
                    Get Started
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-2 border-t border-[#DCE5E0] pt-6 text-xs text-[#52635D] sm:flex-row sm:items-center sm:justify-between">
            <p>Civora — Intelligent Campus Operations Platform</p>
            <p>Role-based workspaces for Students, Faculty, Maintenance &amp; Administrators</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
