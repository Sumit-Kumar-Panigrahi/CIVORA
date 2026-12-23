import type { Metadata } from "next";
import { CalendarCheck2, Lock, Package, Wrench } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/page-header";
import { SectionContainer } from "@/components/public/section-container";
import { LifecycleStepper } from "@/components/public/lifecycle-stepper";
import { CtaBanner } from "@/components/public/cta-banner";

export const metadata: Metadata = {
  title: "How It Works",
  description:
    "See how Civora connects issue reporting, AI triage, maintenance execution, conflict-free facility booking, and asset governance.",
};

const SECONDARY_WORKFLOWS = [
  {
    icon: CalendarCheck2,
    title: "Conflict-Free Facility Booking",
    phase: "Phase 8",
    steps: [
      "Students and faculty browse eligible spaces (`student_bookable` / `faculty_bookable`).",
      "Real-time availability and database-level exclusion (`btree_gist`) prevent double-bookings.",
      "Approvals, cancellations, and notifications feed directly into utilisation analytics.",
    ],
  },
  {
    icon: Package,
    title: "Asset & Inspection Lifecycle",
    phase: "Phase 7",
    steps: [
      "Administrators register institutional equipment and assign unique asset tags.",
      "Allocations and transfers to rooms or departments are logged chronologically.",
      "Maintenance teams link work orders and inspection records directly to each asset.",
    ],
  },
  {
    icon: Lock,
    title: "Institutional Onboarding & RBAC",
    phase: "Phase 4",
    steps: [
      "Students and faculty register with institutional verification and Email OTP.",
      "Maintenance personnel and administrators onboard strictly via admin-issued invitations.",
      "Users can never self-assign privileged roles; RLS enforces workspace isolation.",
    ],
  },
  {
    icon: Wrench,
    title: "Auditability & Reporting",
    phase: "Phase 10",
    steps: [
      "Every critical state transition writes an immutable record to `audit_logs`.",
      "Operational, SLA, and space utilisation reports compute directly from live tables.",
      "Administrators export verified summaries in CSV and PDF formats.",
    ],
  },
];

export default function HowItWorksPage() {
  return (
    <>
      <SectionContainer surface="white" aria-labelledby="how-heading">
        <PageHeader
          title="How Civora Works"
          description="Structured, end-to-end campus workflows from first report to institutional insight."
          actions={<Badge variant="success">End-to-End Operating Model</Badge>}
        />
      </SectionContainer>

      <LifecycleStepper />

      <SectionContainer surface="white" aria-labelledby="workflows-heading">
        <div className="max-w-2xl space-y-2">
          <h2
            id="workflows-heading"
            className="font-display text-2xl font-bold text-[#17231F]"
          >
            Core Operational Workflows Across the Platform
          </h2>
          <p className="text-base text-[#52635D]">
            Each workflow is backed by deterministic PostgreSQL constraints and
            role-scoped permissions.
          </p>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {SECONDARY_WORKFLOWS.map(({ icon: Icon, title, phase, steps }) => (
            <Card key={title}>
              <CardHeader className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#145C45]/10 text-[#145C45]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <Badge variant="neutral">{phase}</Badge>
                </div>
                <CardTitle className="text-lg">{title}</CardTitle>
              </CardHeader>
              <CardContent>
                <ol className="space-y-2.5 text-sm text-[#52635D]">
                  {steps.map((step, idx) => (
                    <li key={step} className="flex items-start gap-2.5">
                      <span className="font-mono text-xs font-semibold text-[#145C45] tabular-nums">
                        {idx + 1}.
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </CardContent>
            </Card>
          ))}
        </div>
      </SectionContainer>

      <CtaBanner />
    </>
  );
}
