import type { Metadata } from "next";
import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { OnboardingForm } from "@/components/auth/onboarding-form";
import { CivoraLogo } from "@/components/shared/civora-logo";
import type { InstitutionDocument } from "@/lib/auth/context";
import { COLLECTIONS, getCollection } from "@/lib/db/collections";

export const metadata: Metadata = {
  title: "Institutional Onboarding",
  robots: { index: false, follow: false },
};

export default async function OnboardingPage() {
  const { userId } = await auth();
  if (!userId) {
    redirect("/login");
  }

  const clerkUser = await currentUser();
  const defaultFullName =
    [clerkUser?.firstName, clerkUser?.lastName].filter(Boolean).join(" ") || "";

  let institutions: Array<{
    id: string;
    name: string;
    code: string;
    isDemo: boolean;
  }> = [];

  try {
    const instCol = await getCollection<InstitutionDocument>(
      COLLECTIONS.INSTITUTIONS
    );
    const docs = await instCol
      .find({ status: "active" })
      .sort({ name: 1 })
      .toArray();
    institutions = docs.map((d) => ({
      id: d._id.toHexString(),
      name: d.name,
      code: d.code,
      isDemo: d.isDemo,
    }));
  } catch {
    institutions = [];
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAF8] px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex justify-center">
          <CivoraLogo showTagline />
        </div>
        <OnboardingForm
          institutions={institutions}
          defaultFullName={defaultFullName}
        />
      </div>
    </div>
  );
}
