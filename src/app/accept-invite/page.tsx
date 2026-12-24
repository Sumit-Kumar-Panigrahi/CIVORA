import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { AcceptInviteCard } from "@/components/auth/accept-invite-card";
import { CivoraLogo } from "@/components/shared/civora-logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Accept Invitation",
  robots: { index: false, follow: false },
};

export default async function AcceptInvitePage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  const { userId } = await auth();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAF8] px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex justify-center">
          <CivoraLogo showTagline />
        </div>

        {!token ? (
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Missing Invitation Token</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-[#52635D]">
              <p>Please open the full invitation link provided by your administrator.</p>
              <Button variant="outline" asChild className="w-full">
                <Link href="/">Return Home</Link>
              </Button>
            </CardContent>
          </Card>
        ) : !userId ? (
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Sign In or Register First</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-[#52635D]">
              <p>
                Verify your invited email address via Sign In or Registration,
                then return to this invitation link.
              </p>
              <div className="flex gap-2.5">
                <Button variant="primary" className="flex-1" asChild>
                  <Link href="/login">Sign In</Link>
                </Button>
                <Button variant="outline" className="flex-1" asChild>
                  <Link href="/register">Register</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <AcceptInviteCard token={token} />
        )}
      </div>
    </div>
  );
}
