import Link from "next/link";
import { FileQuestion } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CivoraLogo } from "@/components/shared/civora-logo";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAF8] px-4 text-center">
      <CivoraLogo className="mb-8" />
      <div className="max-w-md rounded-2xl border border-[#DCE5E0] bg-white p-8 shadow-2xs">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#EAF3FF] text-[#145C45]">
          <FileQuestion className="h-6 w-6" aria-hidden="true" />
        </div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#2F9E72]">
          404 — Page Not Found
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-[#17231F]">
          We couldn&apos;t locate that page
        </h1>
        <p className="mt-2 text-sm text-[#52635D]">
          The requested campus resource or route may have moved or does not exist.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Button variant="primary" asChild>
            <Link href="/">Return Home</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
