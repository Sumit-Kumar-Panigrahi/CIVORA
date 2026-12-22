import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement>;

/**
 * Accessible native select control styled to match Civora form inputs.
 */
export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <div className="relative">
        <select
          ref={ref}
          className={cn(
            "flex h-10 w-full appearance-none rounded-lg border border-[#DCE5E0] bg-white py-2 pr-9 pl-3 text-sm text-[#17231F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145C45] focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50",
            className
          )}
          {...props}
        >
          {children}
        </select>
        <ChevronDown
          className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#52635D]"
          aria-hidden="true"
        />
      </div>
    );
  }
);
Select.displayName = "Select";
