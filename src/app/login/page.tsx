import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Lock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CivoraLogo } from "@/components/shared/civora-logo";

export const metadata: Metadata = {
  title: "Sign In",
  description:
    "Civora account sign-in will become available in Phase 4 (Authentication & User Management).",
  robots: {
    index: false,
    follow: false,
  },
};

export default function LoginPlaceholderPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAF8] px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex justify-center">
          <Link href="/" className="rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145C45]">
            <CivoraLogo showTagline />
          </Link>
        </div>

        <Card>
          <CardHeader className="space-y-3 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF3FF] text-[#1D4ED8]">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="flex justify-center">
              <Badge variant="info">Scheduled for Phase 4</Badge>
            </div>
            <CardTitle className="text-xl">
              Institutional Sign-In Coming Soon
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-5 text-center text-sm text-[#52635D]">
            <p className="leading-relaxed">
              Role-based authentication for Students, Faculty, Maintenance
              Personnel, and Administrators will be enabled in a later
              implementation phase alongside database security policies.
            </p>
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <Button variant="primary" className="flex-1" asChild>
                <Link href="/campus-directory">Explore Demo Directory</Link>
              </Button>
              <Button variant="outline" className="flex-1" asChild>
                <Link href="/">
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Back to Home
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
