import type { Metadata } from "next";
import Link from "next/link";
import { SignIn } from "@clerk/nextjs";
import { CivoraLogo } from "@/components/shared/civora-logo";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to your Civora institutional workspace.",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAF8] px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex justify-center">
          <Link
            href="/"
            className="rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145C45]"
          >
            <CivoraLogo showTagline />
          </Link>
        </div>

        <div className="flex justify-center">
          <SignIn
            routing="hash"
            signUpUrl="/register"
            fallbackRedirectUrl="/dashboard"
          />
        </div>

        <p className="text-center text-xs text-[#52635D]">
          New to Civora?{" "}
          <Link href="/register" className="font-medium text-[#145C45] hover:underline">
            Register an institutional account
          </Link>
        </p>
      </div>
    </div>
  );
}
