import * as React from "react";
import { cn } from "@/lib/utils";

export interface CivoraLogoProps {
  className?: string;
  showTagline?: boolean;
  size?: "sm" | "md" | "lg";
}

/**
 * Civora brand mark and wordmark.
 */
export function CivoraLogo({
  className,
  showTagline = false,
  size = "md",
}: CivoraLogoProps) {
  const iconDimensions =
    size === "sm" ? "h-7 w-7" : size === "lg" ? "h-10 w-10" : "h-8 w-8";
  const textSize =
    size === "sm" ? "text-lg" : size === "lg" ? "text-2xl" : "text-xl";

  return (
    <div className={cn("inline-flex items-center gap-2.5", className)}>
      <svg
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={cn(iconDimensions, "shrink-0")}
        aria-hidden="true"
      >
        <rect width="36" height="36" rx="9" fill="#145C45" />
        <path
          d="M10 24V13.5L18 9L26 13.5V24"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M14.5 24V17.5H21.5V24"
          stroke="#2F9E72"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="18" cy="13.5" r="1.5" fill="#EAF3FF" />
      </svg>
      <div className="flex flex-col leading-none">
        <span
          className={cn(
            "font-display font-bold tracking-tight text-[#17231F]",
            textSize
          )}
        >
          Civora
        </span>
        {showTagline && (
          <span className="mt-0.5 text-[11px] font-medium text-[#52635D]">
            Intelligent Campus Operations
          </span>
        )}
      </div>
    </div>
  );
}
