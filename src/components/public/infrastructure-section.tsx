import Link from "next/link";
import { Building2, ChevronRight, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { SectionContainer } from "@/components/public/section-container";
import { StatusBadge } from "@/components/shared/status-badge";

const HIERARCHY_LEVELS = [
  { level: "01", name: "Institution", example: "Civora University" },
  { level: "02", name: "Campus", example: "Demo Campus" },
  { level: "03", name: "Building", example: "Academic Block A" },
  { level: "04", name: "Floor", example: "Second Floor" },
  { level: "05", name: "Room", example: "Room 204" },
  { level: "06", name: "Facility", example: "Seminar Room 204 (Cap. 45)" },
];

/**
 * Campus infrastructure management storytelling section.
 */
export function InfrastructureSection() {
  return (
    <SectionContainer surface="white" aria-labelledby="infrastructure-heading">
      <div className="grid items-center gap-12 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-5">
          <Badge variant="success">Infrastructure &amp; Directory</Badge>
          <h2
            id="infrastructure-heading"
            className="font-display text-2xl font-bold tracking-tight text-[#17231F] sm:text-3xl"
          >
            Every building, room, and facility—structured in one living directory.
          </h2>
          <p className="text-base leading-relaxed text-[#52635D]">
            Replace scattered spreadsheets with a normalized six-level campus
            hierarchy. Track exact location, seating capacity, availability, and
            condition status across classrooms, laboratories, libraries, and
            seminar halls.
          </p>
          <ul className="space-y-2.5 text-sm text-[#17231F]">
            <li className="flex items-start gap-2.5">
              <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-[#145C45]" aria-hidden="true" />
              <span>
                Public-safe directory visibility controls keep private hostels and
                restricted labs out of public view.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#145C45]" aria-hidden="true" />
              <span>
                Interactive campus mapping links physical locations directly to
                issue reports and facility bookings.
              </span>
            </li>
          </ul>
          <div className="pt-1">
            <Link
              href="/campus-directory"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#145C45] hover:underline"
            >
              Inspect Demo Campus Directory
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-[#DCE5E0] bg-[#F8FAF8] p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <span className="font-display text-sm font-semibold text-[#17231F]">
                Six-Level Campus Hierarchy Model
              </span>
              <StatusBadge status="available" />
            </div>

            <div className="space-y-2.5">
              {HIERARCHY_LEVELS.map((item, index) => (
                <div
                  key={item.level}
                  style={{ marginLeft: `${Math.min(index * 10, 40)}px` }}
                  className="flex items-center justify-between rounded-lg border border-[#DCE5E0] bg-white px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-semibold text-[#145C45] tabular-nums">
                      {item.level}
                    </span>
                    <span className="text-sm font-semibold text-[#17231F]">
                      {item.name}
                    </span>
                  </div>
                  <span className="text-xs text-[#52635D]">{item.example}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </SectionContainer>
  );
}
