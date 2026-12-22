import * as React from "react";
import { Inbox } from "lucide-react";
import { cn } from "@/lib/utils";

export interface EmptyStateProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

/**
 * Consistent empty state for tables, queues, and directories with zero records.
 */
export function EmptyState({
  title,
  description,
  icon,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-xl border border-dashed border-[#DCE5E0] bg-white px-6 py-12 text-center",
        className
      )}
    >
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#EAF3FF] text-[#145C45]">
        {icon ?? <Inbox className="h-6 w-6" aria-hidden="true" />}
      </div>
      <h3 className="font-display text-base font-semibold text-[#17231F]">
        {title}
      </h3>
      <p className="mt-1 max-w-md text-sm text-[#52635D]">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
