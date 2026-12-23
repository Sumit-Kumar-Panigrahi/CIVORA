import type { Metadata } from "next";
import { CheckCircle2, ShieldCheck, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/page-header";
import { SectionContainer } from "@/components/public/section-container";
import { CtaBanner } from "@/components/public/cta-banner";

export const metadata: Metadata = {
  title: "About Civora",
  description:
    "Learn about Civora's mission, PS-01 alignment, software-only architecture, and institutional governance principles.",
};

const PRINCIPLES = [
  {
    title: "Defense-in-Depth Security",
    description:
      "Every workspace enforces route middleware, server-side role verification, and PostgreSQL Row Level Security (RLS) so institutional data never leaks across tenants or roles.",
  },
  {
    title: "Human-in-the-Loop AI",
    description:
      "Server-side AI assists with complaint classification, priority, routing, and pattern detection while Administrators retain final authority and full manual override.",
  },
  {
    title: "Zero Fabricated Metrics",
    description:
      "All operational KPIs, SLA durations, and space utilisation reports are computed directly from persisted database records—never hardcoded.",
  },
  {
    title: "Public Privacy Boundaries",
    description:
      "The public directory exposes only Demo Campus and explicitly opted-in public facilities. Private hostels, restricted labs, and personal records remain strictly private.",
  },
];

export default function AboutPage() {
  return (
    <>
      <SectionContainer surface="white" aria-labelledby="about-heading">
        <PageHeader
          title="About Civora"
          description="Purpose-built software for structured, accountable campus operations."
          actions={<Badge variant="success">PS-01 Aligned Architecture</Badge>}
        />

        <div className="mt-10 grid gap-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <h2
              id="about-heading"
              className="font-display text-2xl font-bold text-[#17231F]"
            >
              Solving fragmented campus operations with one cohesive platform
            </h2>
            <p className="text-base leading-relaxed text-[#52635D]">
              Educational institutions manage diverse physical environments:
              academic blocks, lecture halls, laboratories, libraries, seminar
              venues, and shared institutional equipment. Relying on paper logs,
              ad-hoc messaging, and disconnected spreadsheets creates triage
              delays, blind spots in asset service history, and scheduling
              conflicts.
            </p>
            <p className="text-base leading-relaxed text-[#52635D]">
              Civora brings Students, Faculty, Maintenance Personnel, and
              Administrators into one unified web platform—connecting physical
              infrastructure directories, issue reporting, maintenance execution,
              asset tracking, facility booking, and practical AI intelligence.
            </p>
          </div>

          <Card className="bg-[#F8FAF8] lg:col-span-5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <ShieldCheck className="h-5 w-5 text-[#145C45]" aria-hidden="true" />
                Platform Identity
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-[#52635D]">
              <p>
                <strong className="text-[#17231F]">Category:</strong> Intelligent
                Campus Operations Platform
              </p>
              <p>
                <strong className="text-[#17231F]">Architecture:</strong> Modular
                Monolith (Next.js App Router, TypeScript, PostgreSQL RLS)
              </p>
              <p>
                <strong className="text-[#17231F]">Delivery Model:</strong>{" "}
                Multi-institution capable with an isolated{" "}
                <em>Civora University — Demo Campus</em>
              </p>
            </CardContent>
          </Card>
        </div>
      </SectionContainer>

      <SectionContainer surface="canvas" id="governance" aria-labelledby="governance-heading">
        <div className="max-w-2xl space-y-2">
          <h2
            id="governance-heading"
            className="font-display text-2xl font-bold text-[#17231F]"
          >
            Governance, Privacy &amp; Architectural Principles
          </h2>
          <p className="text-base text-[#52635D]">
            Designed for real institutional accountability rather than a one-off
            prototype.
          </p>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {PRINCIPLES.map((item) => (
            <Card key={item.title}>
              <CardHeader>
                <CardTitle className="text-lg">{item.title}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm leading-relaxed text-[#52635D]">
                {item.description}
              </CardContent>
            </Card>
          ))}
        </div>
      </SectionContainer>

      <SectionContainer surface="white" aria-labelledby="scope-heading">
        <div className="max-w-2xl space-y-2">
          <h2
            id="scope-heading"
            className="font-display text-2xl font-bold text-[#17231F]"
          >
            Clear Scope Discipline (PS-01 Guidelines)
          </h2>
          <p className="text-base text-[#52635D]">
            Civora maintains strict transparency about what the platform covers.
          </p>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <Card className="border-[#2F9E72]/40 bg-[#F8FAF8]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base text-[#145C45]">
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                In Scope — Software Operations
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-[#52635D]">
              <p>• Digital campus infrastructure &amp; public-safe directory</p>
              <p>• Photo-backed complaint reporting, triage, and work orders</p>
              <p>• Institutional asset registry, allocations, and service history</p>
              <p>• Conflict-free facility booking &amp; utilisation analytics</p>
              <p>• Seven server-side AI/ML operational capabilities</p>
            </CardContent>
          </Card>

          <Card className="border-[#DCE5E0] bg-white">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base text-[#17231F]">
                <XCircle className="h-5 w-5 text-[#52635D]" aria-hidden="true" />
                Explicitly Excluded
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-[#52635D]">
              <p>• Physical IoT sensors or hardware prototypes</p>
              <p>• Water or electricity consumption monitoring</p>
              <p>• Public exposure of private hostels or restricted labs</p>
              <p>• Fabricated institutional partnerships or synthetic claims</p>
            </CardContent>
          </Card>
        </div>
      </SectionContainer>

      <CtaBanner />
    </>
  );
}
