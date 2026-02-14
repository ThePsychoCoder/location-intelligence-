"use client";

import { AlertCircle, AlertTriangle, CheckCircle, Info } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { InsightData } from "@/lib/types";
import { cn } from "@/lib/utils";

const iconMap = {
  alert: AlertCircle,
  warning: AlertTriangle,
  success: CheckCircle,
  info: Info,
};

const colorMap = {
  alert: {
    bg: "bg-red-950/30",
    border: "border-red-800",
    icon: "text-red-400",
    badge: "destructive" as const,
  },
  warning: {
    bg: "bg-yellow-950/30",
    border: "border-yellow-800",
    icon: "text-yellow-400",
    badge: "warning" as const,
  },
  success: {
    bg: "bg-emerald-950/30",
    border: "border-emerald-800",
    icon: "text-emerald-400",
    badge: "success" as const,
  },
  info: {
    bg: "bg-blue-950/30",
    border: "border-blue-800",
    icon: "text-blue-400",
    badge: "default" as const,
  },
};

interface InsightCardProps {
  insight: InsightData;
}

export function InsightCard({ insight }: InsightCardProps) {
  const Icon = iconMap[insight.type];
  const colors = colorMap[insight.type];

  return (
    <div
      className={cn(
        "rounded-lg border-l-2 py-4 px-4 transition-colors",
        colors.border,
        colors.bg,
      )}
    >
      <div className="flex items-start gap-3">
        <div className={cn("p-2 rounded-lg flex-shrink-0", colors.icon)}>
          <Icon className="h-5 w-5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <h4 className="text-sm font-semibold text-foreground">
              {insight.title}
            </h4>
            <Badge
              variant={colors.badge}
              className="text-xs font-medium px-2 py-0.5"
            >
              {insight.type.toUpperCase()}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground leading-snug mb-2">
            {insight.description}
          </p>
          {insight.location && (
            <p className="text-xs text-muted-foreground/80 flex items-center gap-1 mb-1">
              <span className="text-sm">📍</span> {insight.location.name} (
              {insight.location.city})
            </p>
          )}
          {insight.metric && (
            <p className="text-xs text-muted-foreground">
              {insight.metric}:{" "}
              <span className="font-semibold text-foreground">
                {insight.value}
              </span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

interface InsightsListProps {
  insights: InsightData[];
}

export function InsightsList({ insights }: InsightsListProps) {
  return (
    <Card className="border border-border bg-card">
      <CardContent className="p-6">
        {insights.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">
            No immediate insights. All locations performing well! 🎉
          </p>
        ) : (
          <div className="space-y-5">
            {insights.map((insight, index) => (
              <InsightCard key={index} insight={insight} />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
