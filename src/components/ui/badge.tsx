import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "bg-[#145C45]/10 text-[#145C45]",
        success: "bg-[#E8F7F0] text-[#145C45]",
        warning: "bg-[#FEF3C7] text-[#B45309]",
        critical: "bg-[#FEE2E2] text-[#B91C1C]",
        info: "bg-[#EAF3FF] text-[#1D4ED8]",
        neutral: "bg-[#F1F5F3] text-[#52635D]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

/**
 * Compact status and metadata pill.
 */
export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
