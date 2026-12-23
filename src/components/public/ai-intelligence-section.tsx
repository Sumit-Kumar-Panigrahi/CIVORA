import {
  AlertTriangle,
  BrainCircuit,
  Camera,
  GitBranch,
  PackageCheck,
  Repeat,
  ShieldCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { SectionContainer } from "@/components/public/section-container";

const AI_PILLARS = [
  {
    icon: BrainCircuit,
    title: "Automated Classification & Priority",
    detail:
      "Structured server-side Gemini analysis categorises complaints and recommends urgency based on operational impact and safety checks.",
  },
  {
    icon: GitBranch,
    title: "Workload-Aware Routing",
    detail:
      "Combines skill-area matching with live PostgreSQL open task counts so maintenance assignments stay balanced.",
  },
  {
    icon: Camera,
    title: "Multimodal Photo Context",
    detail:
      "Optional complaint photographs are analysed alongside text to refine fault category and severity.",
  },
  {
    icon: Repeat,
    title: "Recurring Issue & Predictive Alerts",
    detail:
      "Clusters 90-day complaint patterns and asset repair history to surface hotspots before equipment fails.",
  },
];

/**
 * AI-powered complaint, maintenance, and asset utilisation intelligence section.
 */
export function AiIntelligenceSection() {
  return (
    <SectionContainer surface="canvas" aria-labelledby="ai-section-heading">
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-5">
          <Badge variant="info">AI Operational Intelligence · Phase 9</Badge>
          <h2
            id="ai-section-heading"
            className="font-display text-2xl font-bold tracking-tight text-[#17231F] sm:text-3xl"
          >
            From issue report to resolved work order—with practical AI support.
          </h2>
          <p className="text-base leading-relaxed text-[#52635D]">
            Civora applies AI where it removes real triage friction, never as a
            black box. Administrators retain full override authority, and
            complaint submission never blocks if the AI service is unavailable.
          </p>

          <div className="rounded-xl border border-[#BFDBFE] bg-[#EAF3FF] p-4">
            <div className="flex items-start gap-3">
              <ShieldCheck
                className="mt-0.5 h-5 w-5 shrink-0 text-[#1D4ED8]"
                aria-hidden="true"
              />
              <div className="space-y-1 text-sm text-[#17231F]">
                <p className="font-semibold text-[#1D4ED8]">
                  Human-in-the-Loop &amp; Zero-Blocking Guarantee
                </p>
                <p className="text-xs leading-relaxed text-[#52635D]">
                  PII is stripped before server-side AI calls. If an AI request
                  times out, the complaint persists cleanly for manual triage.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#DCE5E0] bg-white p-4">
            <div className="flex items-start gap-3">
              <PackageCheck
                className="mt-0.5 h-5 w-5 shrink-0 text-[#145C45]"
                aria-hidden="true"
              />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#17231F]">
                  Connected to Assets &amp; Space Utilisation
                </p>
                <p className="text-xs leading-relaxed text-[#52635D]">
                  Every work order links back to institutional assets and room
                  booking calendars—surfacing underused or overloaded spaces
                  without physical sensors or utility meters.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
          {AI_PILLARS.map(({ icon: Icon, title, detail }) => (
            <div
              key={title}
              className="flex flex-col justify-between rounded-xl border border-[#DCE5E0] bg-white p-5 transition-colors hover:border-[#145C45]/40"
            >
              <div className="space-y-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#145C45]/10 text-[#145C45]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="font-display text-base font-semibold text-[#17231F]">
                  {title}
                </h3>
                <p className="text-sm leading-relaxed text-[#52635D]">{detail}</p>
              </div>
              <div className="mt-4 flex items-center gap-1.5 text-[11px] font-medium text-[#52635D]">
                <AlertTriangle className="h-3.5 w-3.5 text-[#2F9E72]" aria-hidden="true" />
                <span>Grounded in PostgreSQL records</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </SectionContainer>
  );
}
