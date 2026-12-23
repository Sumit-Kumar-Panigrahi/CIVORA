import { BarChart3, FileCheck2, Shield, Users } from "lucide-react";
import { SectionContainer } from "@/components/public/section-container";

const STAKEHOLDER_BENEFITS = [
  {
    role: "Students",
    benefit:
      "Clear issue submission with photo context, transparent status tracking, and self-service booking for eligible spaces.",
  },
  {
    role: "Faculty",
    benefit:
      "Reliable classroom and lab readiness, conflict-free seminar hall scheduling, and visibility into department equipment.",
  },
  {
    role: "Maintenance Teams",
    benefit:
      "Structured work orders with exact room locations, reporter photos, asset service history, and mobile-ready progress logs.",
  },
  {
    role: "Administrators",
    benefit:
      "Multi-campus governance, approval controls, AI hotspot alerts, immutable audit logs, and exportable operational reports.",
  },
];

const ANALYTICS_PILLARS = [
  {
    icon: BarChart3,
    title: "Zero Hardcoded Metrics",
    description:
      "Every dashboard KPI, SLA duration, and utilisation chart is computed from actual PostgreSQL records.",
  },
  {
    icon: FileCheck2,
    title: "Exportable Institutional Reports",
    description:
      "Generate operational, SLA, asset, and space utilisation summaries in CSV and PDF formats.",
  },
  {
    icon: Shield,
    title: "Immutable Audit Trails",
    description:
      "Role changes, complaint assignments, booking approvals, and asset transfers write to append-only audit logs.",
  },
  {
    icon: Users,
    title: "Strict Tenant Isolation",
    description:
      "PostgreSQL Row Level Security ensures each institution's operational data stays strictly isolated.",
  },
];

/**
 * Stakeholder benefits and grounded analytics & auditability section.
 */
export function BenefitsGrid() {
  return (
    <SectionContainer surface="white" aria-labelledby="benefits-heading">
      <div className="space-y-14">
        <div>
          <div className="max-w-2xl space-y-2">
            <h2
              id="benefits-heading"
              className="font-display text-2xl font-bold tracking-tight text-[#17231F] sm:text-3xl"
            >
              Operational clarity for every campus stakeholder
            </h2>
            <p className="text-base text-[#52635D]">
              Designed for real institutional workflows without inflated claims.
            </p>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STAKEHOLDER_BENEFITS.map((item) => (
              <div
                key={item.role}
                className="rounded-xl border border-[#DCE5E0] bg-[#F8FAF8] p-5"
              >
                <h3 className="font-display text-base font-semibold text-[#145C45]">
                  {item.role}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#52635D]">
                  {item.benefit}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#DCE5E0] bg-[#F8FAF8] p-6 sm:p-8">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#145C45]">
              Analytics &amp; Governance
            </p>
            <h3 className="font-display text-xl font-bold text-[#17231F] sm:text-2xl">
              Decisions grounded in real records, never guesswork
            </h3>
          </div>

          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {ANALYTICS_PILLARS.map(({ icon: Icon, title, description }) => (
              <div key={title} className="space-y-2">
                <Icon className="h-5 w-5 text-[#145C45]" aria-hidden="true" />
                <h4 className="font-display text-sm font-semibold text-[#17231F]">
                  {title}
                </h4>
                <p className="text-xs leading-relaxed text-[#52635D]">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </SectionContainer>
  );
}
