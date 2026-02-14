"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";

function getChartColors(isDark: boolean) {
  return {
    gridStroke: isDark ? "#27272a" : "#e4e4e7",
    axisStroke: isDark ? "#52525b" : "#a1a1a6",
    tooltipBg: isDark ? "#18181b" : "#ffffff",
    tooltipBorder: isDark ? "#27272a" : "#e4e4e7",
    tooltipText: isDark ? "#fafafa" : "#09090b",
  };
}

interface TrendChartProps {
  data: any[];
  title: string;
  dataKey: string;
  color?: string;
}

export function TrendChart({
  data,
  title,
  dataKey,
  color = "#3b82f6",
}: TrendChartProps) {
  const [isDark, setIsDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setIsDark(document.documentElement.classList.contains("dark"));
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains("dark"));
    });
    observer.observe(document.documentElement, { attributes: true });
    return () => observer.disconnect();
  }, []);

  if (!mounted) return null;

  const colors = getChartColors(isDark);

  return (
    <Card className="bg-card border border-border rounded-2xl p-4 md:p-8 shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold text-foreground">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-2">
        <div className="overflow-x-auto">
          <LineChart width={800} height={350} data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke={colors.gridStroke} />
            <XAxis
              dataKey="date"
              stroke={colors.axisStroke}
              fontSize={12}
              fontWeight={500}
            />
            <YAxis stroke={colors.axisStroke} fontSize={12} fontWeight={500} />
            <Tooltip
              contentStyle={{
                backgroundColor: colors.tooltipBg,
                border: `1px solid ${colors.tooltipBorder}`,
                borderRadius: "8px",
                padding: "12px",
                color: colors.tooltipText,
              }}
            />
            <Line
              type="monotone"
              dataKey={dataKey}
              stroke={color}
              strokeWidth={2}
              dot={{ fill: color, r: 4 }}
              activeDot={{ r: 6, strokeWidth: 2, stroke: colors.tooltipText }}
            />
          </LineChart>
        </div>
      </CardContent>
    </Card>
  );
}

interface BarChartProps {
  data: any[];
  title: string;
  dataKey: string;
  color?: string;
}

export function PerformanceBarChart({
  data,
  title,
  dataKey,
  color = "#3b82f6",
}: BarChartProps) {
  const [isDark, setIsDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setIsDark(document.documentElement.classList.contains("dark"));
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains("dark"));
    });
    observer.observe(document.documentElement, { attributes: true });
    return () => observer.disconnect();
  }, []);

  if (!mounted) return null;

  const colors = getChartColors(isDark);

  return (
    <Card className="bg-card border border-border rounded-2xl p-4 md:p-6">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold text-foreground">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-2">
        <div className="overflow-x-auto">
          <BarChart width={800} height={350} data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke={colors.gridStroke} />
            <XAxis
              dataKey="name"
              stroke={colors.axisStroke}
              fontSize={12}
              fontWeight={500}
              angle={-45}
              textAnchor="end"
              height={80}
            />
            <YAxis stroke={colors.axisStroke} fontSize={12} fontWeight={500} />
            <Tooltip
              contentStyle={{
                backgroundColor: colors.tooltipBg,
                border: `1px solid ${colors.tooltipBorder}`,
                borderRadius: "8px",
                padding: "12px",
                color: colors.tooltipText,
              }}
            />
            <Bar dataKey={dataKey} fill={color} radius={[8, 8, 0, 0]} />
          </BarChart>
        </div>
      </CardContent>
    </Card>
  );
}

interface DistributionChartProps {
  data: any[];
  title: string;
}

const COLORS = ["#10b981", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6"];

export function DistributionChart({ data, title }: DistributionChartProps) {
  const [isDark, setIsDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setIsDark(document.documentElement.classList.contains("dark"));
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains("dark"));
    });
    observer.observe(document.documentElement, { attributes: true });
    return () => observer.disconnect();
  }, []);

  if (!mounted) return null;

  const colors = getChartColors(isDark);

  return (
    <Card className="bg-card border border-border rounded-2xl p-4 md:p-6">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold text-foreground">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-2">
        <div className="overflow-x-auto">
          <PieChart width={800} height={350}>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) =>
                `${name}: ${((percent || 0) * 100).toFixed(0)}%`
              }
              outerRadius={90}
              fill="#8884d8"
              dataKey="value"
              strokeWidth={2}
              stroke={isDark ? "#18181b" : "#ffffff"}
            >
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: colors.tooltipBg,
                border: `1px solid ${colors.tooltipBorder}`,
                borderRadius: "8px",
                padding: "12px",
                color: colors.tooltipText,
              }}
            />
          </PieChart>
        </div>
      </CardContent>
    </Card>
  );
}

interface MultiLineChartProps {
  data: any[];
  title: string;
  lines: { dataKey: string; color: string; name: string }[];
}

export function MultiLineChart({ data, title, lines }: MultiLineChartProps) {
  const [isDark, setIsDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setIsDark(document.documentElement.classList.contains("dark"));
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains("dark"));
    });
    observer.observe(document.documentElement, { attributes: true });
    return () => observer.disconnect();
  }, []);

  if (!mounted) return null;

  const colors = getChartColors(isDark);

  return (
    <Card className="bg-card border border-border rounded-2xl p-4 md:p-6">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold text-foreground">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-2">
        <div className="overflow-x-auto">
          <LineChart width={800} height={350} data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke={colors.gridStroke} />
            <XAxis
              dataKey="date"
              stroke={colors.axisStroke}
              fontSize={12}
              fontWeight={500}
            />
            <YAxis stroke={colors.axisStroke} fontSize={12} fontWeight={500} />
            <Tooltip
              contentStyle={{
                backgroundColor: colors.tooltipBg,
                border: `1px solid ${colors.tooltipBorder}`,
                borderRadius: "8px",
                padding: "12px",
                color: colors.tooltipText,
              }}
            />
            <Legend
              wrapperStyle={{
                paddingTop: "20px",
                fontWeight: 600,
                color: colors.tooltipText,
              }}
            />
            {lines.map((line) => (
              <Line
                key={line.dataKey}
                type="monotone"
                dataKey={line.dataKey}
                stroke={line.color}
                strokeWidth={2}
                name={line.name}
                dot={{ r: 4 }}
                activeDot={{
                  r: 6,
                  strokeWidth: 2,
                  stroke: colors.tooltipText,
                }}
              />
            ))}
          </LineChart>
        </div>
      </CardContent>
    </Card>
  );
}
