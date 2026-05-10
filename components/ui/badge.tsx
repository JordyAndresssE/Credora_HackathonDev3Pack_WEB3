// ============================================
// Credora - Badge Component
// ============================================

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default:
          "bg-slate-100 text-slate-700 border border-slate-200",
        secondary:
          "bg-blue-50 text-blue-700 border border-blue-100",
        success:
          "bg-emerald-50 text-emerald-700 border border-emerald-100",
        warning:
          "bg-amber-50 text-amber-700 border border-amber-100",
        destructive:
          "bg-red-50 text-red-700 border border-red-100",
        outline:
          "border border-slate-300 text-slate-600 bg-white",
        skill:
          "bg-slate-100 text-slate-700 border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-all duration-300 cursor-default",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
