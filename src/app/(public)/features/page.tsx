import type { Metadata } from "next";
import { CheckCircle2, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/page-header";
import { SectionContainer } from "@/components/public/section-container";
import { CtaBanner } from "@/components/public/cta-banner";
import { FEATURE_DOMAINS } from "@/lib/public-demo-data";

export const metadata: Metadata = {
  title: "Features",
  description:
    "Explore Civora's six core operational domains and seven human-in-the-loop AI capabilities traceable to PS-01.",
};

const AI_SEVEN = [
  "1. Complaint Classification (Structured JSON + Department Mapping)",
  "2. Priority Recommendation (Impact + Safety Hazard Checks)",
  "3. Intelligent Routing (Skill Match + Workload Balancing)",
  "4. Recurring Issue Detection (90-Day Hotspot Clustering)",
  "5. Predictive Maintenance (Risk Scoring + Inspection Alerts)",
  "6. Facility Utilisation Intelligence (Reallocation Suggestions)",
  "7. Campus Operations Assistant (Permission-Aware Natural Language Q&A)",
];

export default function FeaturesPage() {
  return (
    <>
      <SectionContainer surface="white" aria-labelledby="features-heading">
        <PageHeader
          title="Platform Capabilities"
          description="Six integrated operational domains and seven practical AI capabilities, each traceable to PS-01."
          actions={<Badge variant="info">Phase 2 Capability Overview</Badge>}
        />

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {FEATURE_DOMAINS.map((domain) => (
            <Card key={domain.id} className="flex flex-col justify-between">
              <CardHeader className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-[#145C45]">
                    {domain.ps01Refs}
                  </span>
                  <Badge variant="neutral">{domain.phaseStatus}</Badge>
                </div>
                <CardTitle className="text-xl">{domain.title}</CardTitle>
                <p className="text-sm leading-relaxed text-[#52635D]">
                  {domain.summary}
                </p>
              </CardHeader>
              <CardContent className="border-t border-[#DCE5E0] pt-4">
                <ul className="space-y-2">
                  {domain.points.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2 text-sm text-[#17231F]"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#2F9E72]"
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      </SectionContainer>

      <SectionContainer surface="canvas" aria-labelledby="ai-seven-heading">
        <div className="rounded-2xl border border-[#BFDBFE] bg-[#EAF3FF] p-6 sm:p-8">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Phase 9 AI Architecture
          </div>
          <h2
            id="ai-seven-heading"
            className="mt-2 font-display text-2xl font-bold text-[#17231F]"
          >
            Seven Practical, Human-in-the-Loop AI Capabilities
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#52635D]">
            All AI workflows execute server-side with strict schema validation,
            PII stripping, and zero-blocking fallbacks so core campus operations
            never stall.
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {AI_SEVEN.map((item) => (
              <div
                key={item}
                className="rounded-lg border border-[#BFDBFE] bg-white px-4 py-3 text-sm font-medium text-[#17231F]"
              >
                {item}
              </div>
            ))}
          </div>
        </div>
      </SectionContainer>

      <CtaBanner />
    </>
  );
}
