import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145C45] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        primary: "bg-[#145C45] text-white hover:bg-[#0F4735] shadow-xs",
        secondary: "bg-[#2F9E72] text-white hover:bg-[#26855F] shadow-xs",
        outline:
          "border border-[#DCE5E0] bg-white text-[#17231F] hover:bg-[#F8FAF8] hover:border-[#145C45]/40",
        ghost: "text-[#17231F] hover:bg-[#145C45]/8 hover:text-[#145C45]",
        soft: "bg-[#EAF3FF] text-[#1D4ED8] hover:bg-[#DCEBFF]",
        danger: "bg-[#B91C1C] text-white hover:bg-[#991B1B] shadow-xs",
      },
      size: {
        sm: "h-8 px-3 text-xs",
        md: "h-10 px-4 py-2",
        lg: "h-11 px-6 text-base",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

/**
 * Primary interactive button following Civora's accessible contrast and focus ring standards.
 */
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { buttonVariants };
