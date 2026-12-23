import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionContainer } from "@/components/public/section-container";

export interface CtaBannerProps {
  headline?: string;
  description?: string;
  primaryLabel?: string;
  primaryHref?: string;
  secondaryLabel?: string;
  secondaryHref?: string;
}

/**
 * Institutional adoption call-to-action band.
 */
export function CtaBanner({
  headline = "Ready to bring structured campus operations to your institution?",
  description = "Explore Civora University's public Demo Campus directory or connect with our team to discuss institutional deployment and phased onboarding.",
  primaryLabel = "Request Institutional Briefing",
  primaryHref = "/contact",
  secondaryLabel = "Browse Campus Directory",
  secondaryHref = "/campus-directory",
}: CtaBannerProps) {
  return (
    <SectionContainer surface="forest" aria-labelledby="cta-banner-heading">
      <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#EAF3FF]">
            Institutional Adoption
          </p>
          <h2
            id="cta-banner-heading"
            className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl"
          >
            {headline}
          </h2>
          <p className="text-base leading-relaxed text-[#E8F7F0]/90">
            {description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            size="lg"
            className="bg-white text-[#145C45] hover:bg-[#EAF3FF]"
            asChild
          >
            <Link href={primaryHref}>
              {primaryLabel}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="border-white/40 bg-transparent text-white hover:bg-white/10"
            asChild
          >
            <Link href={secondaryHref}>{secondaryLabel}</Link>
          </Button>
        </div>
      </div>
    </SectionContainer>
  );
}
