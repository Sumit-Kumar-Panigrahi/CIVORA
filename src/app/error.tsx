"use client";

import * as React from "react";
import { ErrorState } from "@/components/shared/error-state";
import { CivoraLogo } from "@/components/shared/civora-logo";

export default function GlobalErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAF8] px-4">
      <CivoraLogo className="mb-8" />
      <div className="w-full max-w-md">
        <ErrorState
          title="Application Error"
          description="Something unexpected happened while rendering this page. You can retry safely."
          onRetry={reset}
        />
      </div>
    </div>
  );
}
