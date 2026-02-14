"use client";

import { ArrowDown, ArrowUp } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface MetricCardProps {
  title: string;
  value: string | number;
  trend?: number;
  icon: React.ReactNode;
  description?: string;
  iconBgColor?: string;
}

export function MetricCard({
  title,
  value,
  trend,
  icon,
  description,
  iconBgColor = "bg-accent/10 text-accent",
}: MetricCardProps) {
  const isPositive = trend && trend > 0;
  const isNegative = trend && trend < 0;

  return (
    <Card className="border border-border bg-card hover:bg-card/80 transition-colors">
      <CardContent className="p-3 md:p-5">
        <div className="flex flex-col space-y-2 md:space-y-3 text-center">
          {/* Icon and Title */}
          <div className="flex flex-col sm:flex-row items-center gap-2 justify-center flex-wrap">
            <div className={cn("rounded-lg p-2 flex-shrink-0", iconBgColor)}>
              {icon}
            </div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide leading-tight order-last sm:order-none">
              {title}
            </p>
            {trend !== undefined && (
              <span
                className={cn(
                  "inline-flex items-center gap-1 text-xs font-semibold px-2 sm:px-3 py-1 sm:py-1.5 rounded-md whitespace-nowrap flex-shrink-0",
                  isPositive &&
                    "text-emerald-400 bg-emerald-950 border border-emerald-800",
                  isNegative && "text-red-400 bg-red-950 border border-red-800",
                )}
              >
                {isPositive && <ArrowUp className="h-3 w-3" />}
                {isNegative && <ArrowDown className="h-3 w-3" />}
                {Math.abs(trend).toFixed(1)}%
              </span>
            )}
          </div>

          {/* Value and Description */}
          <div>
            <h3 className="text-2xl sm:text-3xl font-bold text-foreground leading-none mb-1">
              {value}
            </h3>
            {description && (
              <p className="text-xs text-muted-foreground">{description}</p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
