import type { Metadata } from "next";
import Link from "next/link";
import { SignOutButton } from "@clerk/nextjs";
import { Clock } from "lucide-react";
import { CivoraLogo } from "@/components/shared/civora-logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Membership Pending",
  robots: { index: false, follow: false },
};

export default function PendingApprovalPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAF8] px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex justify-center">
          <CivoraLogo showTagline />
        </div>

        <Card>
          <CardHeader className="space-y-3 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF3FF] text-[#1D4ED8]">
              <Clock className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="flex justify-center">
              <Badge variant="info">Account Review Required</Badge>
            </div>
            <CardTitle className="text-xl">
              Institutional Membership Pending or Inactive
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5 text-center text-sm text-[#52635D]">
            <p className="leading-relaxed">
              Your account is authenticated, but your institutional membership
              is either awaiting administrator approval or currently inactive.
            </p>
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <Button variant="primary" className="flex-1" asChild>
                <Link href="/dashboard">Check Status Again</Link>
              </Button>
              <SignOutButton redirectUrl="/">
                <Button variant="outline" className="flex-1">
                  Sign Out
                </Button>
              </SignOutButton>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
