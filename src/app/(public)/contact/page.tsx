import type { Metadata } from "next";
import Link from "next/link";
import { Building2, Clock, Mail, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/page-header";
import { SectionContainer } from "@/components/public/section-container";
import { ContactEnquiryForm } from "@/components/public/contact-enquiry-form";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Connect with the Civora team for institutional enquiries and platform demonstrations.",
};

export default function ContactPage() {
  return (
    <SectionContainer surface="canvas" aria-labelledby="contact-heading">
      <div className="space-y-8">
        <PageHeader
          title="Contact & Institutional Enquiries"
          description="Reach out regarding institutional onboarding, Demo Campus walkthroughs, or platform architecture."
          actions={<Badge variant="neutral">Phase 2 Frontend Preview</Badge>}
        />

        <div id="contact-heading" className="grid items-start gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <ContactEnquiryForm />
          </div>

          <div className="space-y-5 lg:col-span-5">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  Official Contact Channels
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm text-[#52635D]">
                <div className="flex items-start gap-3">
                  <Mail
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#145C45]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold text-[#17231F]">
                      Institutional Email
                    </p>
                    <p className="text-xs">Official contact details coming soon.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#145C45]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold text-[#17231F]">
                      Office Address
                    </p>
                    <p className="text-xs">Official contact details coming soon.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#145C45]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold text-[#17231F]">
                      Support Availability
                    </p>
                    <p className="text-xs">Official contact details coming soon.</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Building2 className="h-4 w-4 text-[#145C45]" aria-hidden="true" />
                  Explore Demo Campus Now
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-xs leading-relaxed text-[#52635D]">
                <p>
                  While institutional onboarding and authentication are
                  scheduled for Phase 4, you can inspect publicly visible spaces
                  in our Demo Campus directory today.
                </p>
                <Link
                  href="/campus-directory"
                  className="inline-block font-semibold text-[#145C45] hover:underline"
                >
                  Open Public Campus Directory →
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </SectionContainer>
  );
}
