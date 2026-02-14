"use client";

import { ReactNode, useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";

/**
 * ChartDetailModal - Reusable modal component for displaying chart details
 *
 * Features:
 * - Displays enlarged chart at the top
 * - Shows KPI summary cards below chart
 * - Includes detailed sections for business context
 * - Fully responsive with premium spacing
 * - Supports any Recharts chart type
 *
 * @example
 * ```tsx
 * <ChartDetailModal
 *   open={activeChart === "weekly"}
 *   onOpenChange={() => setActiveChart(null)}
 *   title="Weekly Performance Trends"
 *   description="Shows aggregated weekly impressions and engagement."
 *   businessInsight="Helps identify growth patterns over time."
 *   dataSource="Supabase table: kpis"
 *   calculationLogic="Impressions = maps + search. Engagement = phone_calls + direction_requests."
 *   technicalDetails="Uses Recharts LineChart with time-based X-axis."
 *   summaryStats={[
 *     { label: "Total Weeks", value: 10 },
 *     { label: "Peak Impressions", value: 172 },
 *   ]}
 * >
 *   <LineChart width={900} height={500} data={data}>
 *     <XAxis dataKey="date" />
 *     <YAxis />
 *     <Line dataKey="value" stroke="#3b82f6" />
 *   </LineChart>
 * </ChartDetailModal>
 * ```
 */
interface ChartDetailModalProps {
  /** Controls modal open/close state */
  open: boolean;
  /** Callback when modal state changes */
  onOpenChange: (open: boolean) => void;
  /** Modal title displayed at the top */
  title: string;
  /** Description of what the chart shows */
  description: string;
  /** Business value and insights from the chart */
  businessInsight: string;
  /** Where the data comes from (tables, APIs, etc.) */
  dataSource: string;
  /** How the metrics are calculated */
  calculationLogic: string;
  /** Technical implementation details */
  technicalDetails: string;
  /** Optional KPI cards shown below the chart */
  summaryStats?: {
    label: string;
    value: string | number;
  }[];
  /** The chart component to display (any Recharts chart) */
  children: ReactNode;
}

export function ChartDetailModal({
  open,
  onOpenChange,
  title,
  description,
  businessInsight,
  dataSource,
  calculationLogic,
  technicalDetails,
  summaryStats = [],
  children,
}: ChartDetailModalProps) {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (open) {
      const timeout = setTimeout(() => {
        setIsReady(true);
      }, 50);

      return () => clearTimeout(timeout);
    }

    setIsReady(false);
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="fixed left-[50%] top-[50%] z-50 w-[95vw] max-w-5xl translate-x-[-50%] translate-y-[-50%] gap-0 shadow-lg duration-200 rounded-xl bg-background border border-border overflow-hidden max-h-[95vh] flex flex-col">
        <div className="overflow-y-auto flex-1 p-4 sm:p-6 md:p-8">
          <DialogHeader className="mb-4">
            <DialogTitle className="text-lg sm:text-xl md:text-2xl font-bold">
              {title}
            </DialogTitle>
          </DialogHeader>

          <div className="flex justify-center mb-6 md:mb-8">
            <div className="w-full overflow-x-auto">{isReady && children}</div>
          </div>

          {summaryStats.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-1.5 sm:gap-3 md:gap-4 mb-6 md:mb-8">
              {summaryStats.map((stat, index) => (
                <Card key={index} className="bg-card border border-border">
                  <CardContent className="p-2 sm:p-3 md:p-4 text-center">
                    <p className="text-[10px] sm:text-xs md:text-sm text-muted-foreground truncate">
                      {stat.label}
                    </p>
                    <p className="text-base sm:text-lg md:text-xl font-bold mt-0.5 sm:mt-1 md:mt-2 truncate">
                      {stat.value}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          <div className="space-y-3 sm:space-y-4 md:space-y-6 text-xs sm:text-sm md:text-base leading-relaxed">
            <div>
              <h3 className="text-base md:text-lg font-semibold mb-2 md:mb-3">
                What This Chart Shows
              </h3>
              <p className="text-muted-foreground leading-6 md:leading-7">
                {description}
              </p>
            </div>

            <div>
              <h3 className="text-base md:text-lg font-semibold mb-2 md:mb-3">
                Business Insight
              </h3>
              <p className="text-muted-foreground leading-7">
                {businessInsight}
              </p>
            </div>

            <div>
              <h3 className="text-base md:text-lg font-semibold mb-2 md:mb-3">
                Data Source
              </h3>
              <p className="text-muted-foreground leading-7">{dataSource}</p>
            </div>

            <div>
              <h3 className="text-base md:text-lg font-semibold mb-2 md:mb-3">
                How It Is Calculated
              </h3>
              <p className="text-muted-foreground leading-7">
                {calculationLogic}
              </p>
            </div>

            <div>
              <h3 className="text-base md:text-lg font-semibold mb-2 md:mb-3">
                Technical Implementation
              </h3>
              <p className="text-muted-foreground leading-7">
                {technicalDetails}
              </p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
