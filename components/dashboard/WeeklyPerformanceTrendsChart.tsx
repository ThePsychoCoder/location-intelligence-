"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Line,
  LineChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

interface WeeklyPerformancePoint {
  week: string;
  impressions: number;
  engagement: number;
}

export default function WeeklyPerformanceTrendsChart({
  transformedData,
  onTitleClick,
  titleClassName,
}: {
  transformedData: WeeklyPerformancePoint[];
  onTitleClick?: () => void;
  titleClassName?: string;
}) {
  console.log("FINAL transformedData:", transformedData);

  if (!transformedData || transformedData.length === 0) {
    return (
      <Card className="bg-card border border-border rounded-2xl p-4 md:p-6">
        <CardHeader className="pb-3">
          <CardTitle
            className={`text-sm font-semibold text-foreground ${
              titleClassName ?? ""
            }`}
            onClick={onTitleClick}
          >
            Weekly Performance Trends
          </CardTitle>
        </CardHeader>
        <CardContent
          className="pt-2 flex items-center justify-center text-sm text-muted-foreground"
          style={{ height: 350 }}
        >
          No chart data
        </CardContent>
      </Card>
    );
  }

  const formattedData = transformedData.map((item) => ({
    ...item,
    timestamp: new Date(item.week).getTime(),
  }));

  return (
    <Card className="bg-card border border-border rounded-2xl p-4 md:p-6">
      <CardHeader className="pb-3">
        <CardTitle
          className={`text-sm font-semibold text-foreground ${
            titleClassName ?? ""
          }`}
          onClick={onTitleClick}
        >
          Weekly Performance Trends
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-2">
        <div className="w-full overflow-x-auto -mx-4 sm:-mx-6">
          <div className="min-w-[400px] sm:min-w-[500px] md:min-w-[600px] lg:min-w-[800px]">
            <LineChart
              width={Math.min(window?.innerWidth || 400, 800)}
              height={300}
              data={formattedData}
              margin={{ top: 10, right: 20, left: 0, bottom: 15 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(255,255,255,0.1)"
              />
              <XAxis
                dataKey="timestamp"
                type="number"
                scale="time"
                domain={["auto", "auto"]}
                tickFormatter={(value) =>
                  new Date(value).toLocaleDateString("en-US", {
                    month: "short",
                    day: "2-digit",
                  })
                }
              />
              <YAxis stroke="#9ca3af" domain={["auto", "auto"]} />
              <Tooltip
                labelFormatter={(value) =>
                  new Date(value).toLocaleDateString("en-US", {
                    month: "short",
                    day: "2-digit",
                    year: "numeric",
                  })
                }
              />
              <Line
                type="monotone"
                dataKey="impressions"
                stroke="#60a5fa"
                strokeWidth={3}
              />
              <Line
                type="monotone"
                dataKey="engagement"
                stroke="#34d399"
                strokeWidth={3}
              />
            </LineChart>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
