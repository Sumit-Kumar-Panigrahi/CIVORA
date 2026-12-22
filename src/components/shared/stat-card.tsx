import * as React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface StatCardProps {
  label: string;
  value: string | number;
  helperText?: string;
  icon?: React.ReactNode;
  className?: string;
}

/**
 * Clean KPI summary card using tabular numerals for aligned metrics.
 */
export function StatCard({
  label,
  value,
  helperText,
  icon,
  className,
}: StatCardProps) {
  return (
    <Card className={cn("transition-shadow hover:shadow-xs", className)}>
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs font-medium uppercase tracking-wider text-[#52635D]">
              {label}
            </p>
            <p className="font-display text-2xl font-bold tabular-nums text-[#17231F]">
              {value}
            </p>
          </div>
          {icon && (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#145C45]/10 text-[#145C45]">
              {icon}
            </div>
          )}
        </div>
        {helperText && (
          <p className="mt-2.5 text-xs text-[#52635D]">{helperText}</p>
        )}
      </CardContent>
    </Card>
  );
}
