import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Animated loading placeholder block.
 */
export function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("animate-pulse rounded-md bg-[#E6ECE8]", className)}
      {...props}
    />
  );
}
