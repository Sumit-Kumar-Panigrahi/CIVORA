import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/shared/page-header";
import { SectionContainer } from "@/components/public/section-container";
import { DirectoryExplorer } from "@/components/public/directory-explorer";
import { DEMO_CAMPUS_NAME } from "@/lib/public-demo-data";

export const metadata: Metadata = {
  title: "Campus Directory",
  description:
    "Explore publicly visible campus buildings and facilities for Civora University — Demo Campus.",
};

export default function CampusDirectoryPage() {
  return (
    <SectionContainer surface="canvas" aria-labelledby="directory-heading">
      <div className="space-y-6">
        <PageHeader
          title="Public Campus Directory"
          description={`Browse publicly visible buildings and facilities for ${DEMO_CAMPUS_NAME}.`}
          actions={<Badge variant="info">Demo Campus Data</Badge>}
        />

        <div
          id="directory-heading"
          className="flex items-start gap-3 rounded-xl border border-[#BFDBFE] bg-[#EAF3FF] p-4 text-sm text-[#17231F]"
        >
          <ShieldCheck
            className="mt-0.5 h-5 w-5 shrink-0 text-[#1D4ED8]"
            aria-hidden="true"
          />
          <div className="space-y-1">
            <p className="font-semibold text-[#1D4ED8]">
              Public Visibility &amp; Privacy Boundary
            </p>
            <p className="text-xs leading-relaxed text-[#52635D]">
              This directory displays illustrative demonstration records for{" "}
              <strong>{DEMO_CAMPUS_NAME}</strong> marked{" "}
              <code>is_public = true</code>. Private hostels, restricted
              laboratories, personal records, and confidential institutional
              information are never exposed publicly.
            </p>
          </div>
        </div>

        <DirectoryExplorer />
      </div>
    </SectionContainer>
  );
}
