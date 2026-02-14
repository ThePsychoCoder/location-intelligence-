import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?:
    | "default"
    | "secondary"
    | "destructive"
    | "outline"
    | "success"
    | "warning";
}

function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-lg border px-3 py-1 text-xs font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent",
        {
          "border-accent bg-accent text-accent-foreground hover:bg-accent/90":
            variant === "default",
          "border-border bg-muted text-muted-foreground hover:bg-muted/80":
            variant === "secondary",
          "border-red-800 bg-red-950 text-red-400 hover:bg-red-900":
            variant === "destructive",
          "border-border bg-transparent text-foreground hover:bg-muted":
            variant === "outline",
          "border-emerald-800 bg-emerald-950 text-emerald-400 hover:bg-emerald-900":
            variant === "success",
          "border-yellow-800 bg-yellow-950 text-yellow-400 hover:bg-yellow-900":
            variant === "warning",
        },
        className,
      )}
      {...props}
    />
  );
}

export { Badge };
