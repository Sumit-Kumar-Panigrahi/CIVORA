import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Layers,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/shared/status-badge";

const TRUST_SIGNALS = [
  { icon: Layers, label: "Multi-Campus Hierarchy" },
  { icon: ShieldCheck, label: "4 Role Workspaces" },
  { icon: Sparkles, label: "7 AI Capabilities" },
  { icon: CheckCircle2, label: "100% Software-Based" },
];

/**
 * Editorial asymmetric hero section with architectural operations composition.
 */
export function HeroSection() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative overflow-hidden border-b border-[#DCE5E0] bg-white"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-[#F8FAF8] to-white"
      />
      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="space-y-7 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#DCE5E0] bg-[#F8FAF8] px-3.5 py-1.5 text-xs font-medium text-[#145C45]">
              <span className="h-2 w-2 rounded-full bg-[#2F9E72]" aria-hidden="true" />
              Intelligent Campus Operations Platform
            </div>

            <div className="space-y-4">
              <h1
                id="hero-heading"
                className="font-display text-3xl font-bold tracking-tight text-[#17231F] sm:text-4xl lg:text-[2.75rem] lg:leading-[1.12]"
              >
                A smarter way to manage, maintain and optimise your campus.
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-[#52635D] sm:text-lg">
                Civora unifies campus infrastructure directories, issue reporting,
                maintenance workflows, asset registries, and space utilisation in
                one role-based platform—supported by practical, human-in-the-loop
                AI.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary" size="lg" asChild>
                <Link href="/campus-directory">
                  Explore Campus Directory
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <Link href="/how-it-works">See How Civora Works</Link>
              </Button>
            </div>

            <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5 border-t border-[#DCE5E0] pt-6 sm:flex sm:flex-wrap sm:gap-x-6">
              {TRUST_SIGNALS.map(({ icon: Icon, label }) => (
                <li
                  key={label}
                  className="flex items-center gap-2 text-xs font-medium text-[#52635D]"
                >
                  <Icon className="h-4 w-4 shrink-0 text-[#145C45]" aria-hidden="true" />
                  <span>{label}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-[#DCE5E0] bg-[#F8FAF8] p-3 shadow-sm sm:p-4">
              <div className="rounded-xl border border-[#DCE5E0] bg-white">
                <div className="flex items-center justify-between border-b border-[#DCE5E0] px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#145C45]" aria-hidden="true" />
                    <span className="font-display text-xs font-semibold text-[#17231F]">
                      Civora University — Demo Campus
                    </span>
                  </div>
                  <Badge variant="info">Illustrative Preview</Badge>
                </div>

                <div className="grid gap-3 p-4 sm:grid-cols-2">
                  <div className="rounded-lg border border-[#DCE5E0] bg-[#F8FAF8] p-3.5">
                    <div className="flex items-center justify-between text-xs text-[#52635D]">
                      <span>Active Campus Buildings</span>
                      <Building2 className="h-4 w-4 text-[#145C45]" aria-hidden="true" />
                    </div>
                    <p className="mt-1.5 font-display text-2xl font-bold tabular-nums text-[#17231F]">
                      4
                    </p>
                    <p className="mt-1 text-[11px] text-[#52635D]">
                      Public-safe directory preview
                    </p>
                  </div>

                  <div className="rounded-lg border border-[#DCE5E0] bg-[#F8FAF8] p-3.5">
                    <div className="flex items-center justify-between text-xs text-[#52635D]">
                      <span>Sample Work Order Queue</span>
                      <ClipboardCheck className="h-4 w-4 text-[#2F9E72]" aria-hidden="true" />
                    </div>
                    <p className="mt-1.5 font-display text-2xl font-bold tabular-nums text-[#17231F]">
                      3
                    </p>
                    <p className="mt-1 text-[11px] text-[#52635D]">
                      Triaged with AI routing notes
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5 px-4 pb-4">
                  <div className="flex items-center justify-between rounded-lg border border-[#DCE5E0] px-3.5 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-[#17231F]">
                        Academic Block A · Lecture Hall 101
                      </p>
                      <p className="truncate text-[11px] text-[#52635D]">
                        Capacity 120 · Faculty Bookable
                      </p>
                    </div>
                    <StatusBadge status="available" />
                  </div>

                  <div className="flex items-center justify-between rounded-lg border border-[#DCE5E0] px-3.5 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-[#17231F]">
                        Engineering Annex · Computing Lab 2
                      </p>
                      <p className="truncate text-[11px] text-[#52635D]">
                        Work Order #WO-318 · HVAC Inspection
                      </p>
                    </div>
                    <StatusBadge status="in_progress" />
                  </div>

                  <div className="flex items-start gap-2.5 rounded-lg border border-[#BFDBFE] bg-[#EAF3FF] px-3.5 py-2.5">
                    <Sparkles
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8]"
                      aria-hidden="true"
                    />
                    <div className="text-xs text-[#17231F]">
                      <span className="font-semibold text-[#1D4ED8]">
                        AI Triage Summary:
                      </span>{" "}
                      Recommended priority <span className="font-medium">Medium</span>{" "}
                      · Suggested team: <span className="font-medium">AV &amp; Electrical</span>{" "}
                      (Admin retains final approval).
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
