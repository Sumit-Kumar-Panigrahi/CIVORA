import * as React from "react";
import { cn } from "@/lib/utils";

export interface SectionContainerProps {
  id?: string;
  surface?: "canvas" | "white" | "forest";
  className?: string;
  children: React.ReactNode;
  "aria-labelledby"?: string;
}

/**
 * Provides consistent editorial vertical rhythm, max-width framing, and alternating surface bands.
 */
export function SectionContainer({
  id,
  surface = "canvas",
  className,
  children,
  "aria-labelledby": ariaLabelledBy,
}: SectionContainerProps) {
  const surfaceClasses =
    surface === "white"
      ? "bg-white border-y border-[#DCE5E0]"
      : surface === "forest"
        ? "bg-[#145C45] text-white"
        : "bg-[#F8FAF8]";

  return (
    <section
      id={id}
      aria-labelledby={ariaLabelledBy}
      className={cn("py-16 sm:py-20 lg:py-24", surfaceClasses, className)}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">{children}</div>
    </section>
  );
}
