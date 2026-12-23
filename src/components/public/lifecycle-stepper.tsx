import { SectionContainer } from "@/components/public/section-container";

const LIFECYCLE_STEPS = [
  {
    step: "01",
    title: "Report & Locate",
    actor: "Student / Faculty",
    description:
      "Select the exact building, floor, room, or facility, describe the issue, and attach supporting photographs.",
  },
  {
    step: "02",
    title: "AI Triage & Assign",
    actor: "Gemini + Administrator",
    description:
      "Server-side AI classifies category, suggests priority, and recommends a balanced maintenance assignee for admin confirmation.",
  },
  {
    step: "03",
    title: "Execute & Verify",
    actor: "Maintenance Team",
    description:
      "Field staff inspect linked asset history, log repair progress, upload completion photos, and notify the reporter.",
  },
  {
    step: "04",
    title: "Analyse & Prevent",
    actor: "Analytics & Operations",
    description:
      "SLA durations, recurring issue hotspots, and space utilisation patterns are computed directly from persisted records.",
  },
];

/**
 * 4-stage operational loop reusable across Home and How It Works.
 */
export function LifecycleStepper() {
  return (
    <SectionContainer surface="canvas" aria-labelledby="lifecycle-heading">
      <div className="max-w-2xl space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#145C45]">
          How Civora Works
        </p>
        <h2
          id="lifecycle-heading"
          className="font-display text-2xl font-bold tracking-tight text-[#17231F] sm:text-3xl"
        >
          Built around complete, accountable operational loops
        </h2>
      </div>

      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {LIFECYCLE_STEPS.map((item) => (
          <div
            key={item.step}
            className="flex flex-col justify-between rounded-xl border border-[#DCE5E0] bg-white p-5"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#145C45] font-display text-sm font-bold tabular-nums text-white">
                  {item.step}
                </span>
                <span className="text-xs font-medium text-[#52635D]">
                  {item.actor}
                </span>
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold text-[#17231F]">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#52635D]">
                {item.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </SectionContainer>
  );
}
