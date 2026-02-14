"use client";

import { useState, useEffect } from "react";
import { Location, Review, KPI, LocationWithMetrics } from "@/lib/types";
import { supabase } from "@/lib/supabase";
import { formatNumber, calculateTrend } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { LocationDetailModal } from "@/components/dashboard/LocationDetailModal";
import {
  AlertCircle,
  TrendingUp,
  TrendingDown,
  CheckCircle2,
} from "lucide-react";

export default function ExecutiveOverview() {
  const [locations, setLocations] = useState<Location[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [kpis, setKPIs] = useState<KPI[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(
    null,
  );

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const { data: locationsData, error: locationsError } = await supabase
        .from("locations")
        .select("*");

      if (locationsError) throw locationsError;

      const { data: reviewsData, error: reviewsError } = await supabase
        .from("reviews")
        .select("*");

      if (reviewsError) throw reviewsError;

      const { data: kpisData, error: kpisError } = await supabase
        .from("kpis")
        .select("*");

      if (kpisError) throw kpisError;

      setLocations(locationsData || []);
      setReviews(reviewsData || []);
      setKPIs(kpisData || []);
      setLoading(false);
    } catch (error) {
      console.error("Error loading data:", error);
      setLoading(false);
    }
  };

  const analytics = computeAnalytics(locations, reviews, kpis);
  const insights = generateInsights(locations, reviews, kpis);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-accent border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-muted-foreground font-medium">
            Loading Intelligence Platform...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 lg:space-y-8">
      {/* SECTION 1: Network Health Score Hero */}
      <section className="space-y-3 lg:space-y-6">
        <div className="space-y-1 mb-2 lg:mb-4">
          <h1 className="text-xl lg:text-4xl font-semibold tracking-tight text-foreground">
            Executive Overview
          </h1>
          <p className="text-xs lg:text-base text-muted-foreground">
            Network health & key metrics
          </p>
        </div>
        <div className="bg-card border border-border rounded-xl lg:rounded-2xl p-2 sm:p-3 md:p-4 lg:p-8">
          <div className="flex flex-row items-center justify-between gap-2 sm:gap-3 md:gap-4 lg:gap-8">
            <div className="flex-1 min-w-0">
              <p className="text-[8px] sm:text-[9px] md:text-[10px] lg:text-xs font-semibold text-muted-foreground uppercase tracking-wide truncate">
                Network Health Score
              </p>
              <div className="flex items-baseline gap-0.5 sm:gap-1 md:gap-2 lg:gap-3 mt-1 lg:mt-2 flex-wrap">
                <span className="text-2xl sm:text-3xl md:text-5xl lg:text-7xl font-bold text-foreground leading-none">
                  {analytics.healthScore}
                </span>
                <span className="text-xs sm:text-sm md:text-base lg:text-lg text-muted-foreground font-medium">
                  / 100
                </span>
              </div>
              <div className="mt-1 lg:mt-6 flex flex-row items-center gap-1 sm:gap-1.5 md:gap-2 lg:gap-4 flex-wrap">
                <div className="flex items-center gap-0.5 sm:gap-1 md:gap-1.5 lg:gap-2 flex-shrink-0">
                  {analytics.healthTrend > 0 ? (
                    <>
                      <TrendingUp className="w-2 h-2 sm:w-2.5 sm:h-2.5 md:w-3 md:h-3 lg:w-4 lg:h-4 text-emerald-500 shrink-0" />
                      <span className="text-[8px] sm:text-[9px] md:text-[10px] lg:text-sm text-emerald-500 font-semibold whitespace-nowrap">
                        +{analytics.healthTrend.toFixed(1)}%
                      </span>
                    </>
                  ) : (
                    <>
                      <TrendingDown className="w-2 h-2 sm:w-2.5 sm:h-2.5 md:w-3 md:h-3 lg:w-4 lg:h-4 text-red-500 shrink-0" />
                      <span className="text-[8px] sm:text-[9px] md:text-[10px] lg:text-sm text-red-500 font-semibold whitespace-nowrap">
                        {analytics.healthTrend.toFixed(1)}%
                      </span>
                    </>
                  )}
                </div>
                <div className="flex items-center px-1.5 sm:px-2 md:px-2.5 lg:px-3 py-0.5 lg:py-1 rounded-full bg-muted border border-border flex-shrink-0">
                  <span className="text-[7px] sm:text-[8px] md:text-[9px] lg:text-xs font-semibold text-foreground whitespace-nowrap">
                    {getHealthStatus(analytics.healthScore)}
                  </span>
                </div>
              </div>
              <p className="hidden md:block mt-1 lg:mt-4 text-[8px] lg:text-sm text-muted-foreground truncate">
                Based on rating stability, engagement trend, and reply rate.
              </p>
            </div>
            <div className="shrink-0">
              <HealthScoreCircle score={analytics.healthScore} />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: Top 5 At-Risk Locations */}
      <section className="space-y-3 lg:space-y-6">
        <h2 className="text-base lg:text-xl font-semibold tracking-tight text-foreground">
          Top 5 At-Risk Locations
        </h2>
        <div className="space-y-4">
          {analytics.atRiskLocations.map((loc, idx) => (
            <div
              key={loc.location_id}
              className="bg-card border border-border rounded-lg lg:rounded-xl p-1.5 sm:p-2 md:p-3 lg:p-6 hover:bg-muted hover:border-accent/50 transition-all duration-200 cursor-pointer"
              onClick={() => setSelectedLocation(loc)}
            >
              <div className="flex flex-row items-center justify-between gap-1 sm:gap-1.5 md:gap-2 lg:gap-4">
                <div className="flex items-center gap-1.5 sm:gap-2 md:gap-2.5 lg:gap-4 min-w-0 flex-shrink">
                  <div className="shrink-0 w-5 sm:w-5.5 md:w-6 lg:w-8 h-5 sm:h-5.5 md:h-6 lg:h-8 rounded-full bg-muted flex items-center justify-center border border-border">
                    <span className="text-[8px] sm:text-[9px] md:text-[10px] lg:text-xs font-bold text-foreground">
                      {idx + 1}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-[8px] sm:text-[9px] md:text-xs lg:text-sm font-semibold text-foreground truncate">
                      {loc.store_code}
                    </p>
                    <p className="text-[7px] sm:text-[8px] md:text-[10px] lg:text-xs text-muted-foreground truncate">
                      {loc.city}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-0.5 sm:gap-1 md:gap-1.5 lg:gap-3 shrink-0">
                  <MetricBadge
                    label="Rating"
                    value={loc.average_rating.toFixed(2)}
                    variant={
                      loc.average_rating < 3
                        ? "destructive"
                        : loc.average_rating < 3.5
                          ? "warning"
                          : "default"
                    }
                  />
                  <MetricBadge
                    label="Reply"
                    value={`${(loc.replyRate || 0).toFixed(0)}%`}
                    variant={(loc.replyRate || 0) < 30 ? "warning" : "default"}
                  />
                  <MetricBadge
                    label="Engagement"
                    value={formatNumber(loc.totalEngagement || 0)}
                    variant="default"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 3 & 4: Key Business Insights & Recommended Actions */}
      <Card className="bg-card border border-border rounded-xl lg:rounded-2xl p-3 lg:p-8">
        <div className="space-y-3 lg:space-y-8">
          {/* Key Business Insights */}
          <div className="space-y-2 lg:space-y-6">
            <h2 className="text-base lg:text-xl font-semibold tracking-tight text-foreground">
              Key Business Insights
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-2 lg:gap-6">
              {insights.summary.map((insight, idx) => (
                <div
                  key={idx}
                  className="bg-muted border border-border rounded-lg lg:rounded-2xl p-3 lg:p-8"
                >
                  <p className="text-[11px] lg:text-base leading-relaxed text-muted-foreground font-medium">
                    {insight}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Recommended Actions */}
          <div className="space-y-2 lg:space-y-6">
            <h2 className="text-base lg:text-xl font-semibold tracking-tight text-foreground">
              Recommended Actions
            </h2>
            <div className="space-y-4">
              {insights.actions.map((action, idx) => {
                const isHighPriority = action.priority === "high";
                return (
                  <div
                    key={idx}
                    className={`rounded-xl p-5 flex items-start gap-4 border transition-colors ${
                      isHighPriority
                        ? "bg-red-950/20 border-red-500/30 hover:bg-red-950/30"
                        : "bg-card border-border hover:bg-muted"
                    }`}
                  >
                    <div className="shrink-0 mt-0.5">
                      {action.priority === "high" ? (
                        <AlertCircle className="w-5 h-5 text-red-500" />
                      ) : action.priority === "medium" ? (
                        <TrendingDown className="w-5 h-5 text-yellow-500" />
                      ) : (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground">
                        {action.title}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {action.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </Card>

      {/* Footer */}
      <div className="mt-12 pt-8 border-t border-border">
        <p className="text-xs text-muted-foreground text-center">
          Analyzing {locations.length} locations • {reviews.length} reviews •{" "}
          {kpis.length} records
        </p>
      </div>

      {/* Location Detail Modal */}
      <LocationDetailModal
        open={selectedLocation !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedLocation(null);
        }}
        location={selectedLocation}
        reviews={reviews}
        kpis={kpis}
        type="location"
        allLocations={locations}
      />
    </div>
  );
}

function computeAnalytics(
  locations: Location[],
  reviews: Review[],
  kpis: KPI[],
) {
  const avgRating =
    locations.reduce((sum, loc) => sum + loc.average_rating, 0) /
      locations.length || 0;

  const totalReviews = reviews.length;
  const repliedReviews = reviews.filter((r) => r.has_reply).length;
  const replyRate =
    totalReviews > 0 ? (repliedReviews / totalReviews) * 100 : 0;

  const totalImpressions = kpis.reduce(
    (sum, kpi) =>
      sum + (kpi.impressions_maps || 0) + (kpi.impressions_search || 0),
    0,
  );

  const totalEngagement = kpis.reduce(
    (sum, kpi) =>
      sum +
      (kpi.phone_calls || 0) +
      (kpi.direction_requests || 0) +
      (kpi.website_clicks || 0),
    0,
  );

  // Trend calculation
  const midPoint = Math.floor(kpis.length / 2);
  const recentKPIs = kpis.slice(midPoint);
  const previousKPIs = kpis.slice(0, midPoint);

  const recentImpressions = recentKPIs.reduce(
    (sum, k) => sum + (k.impressions_maps || 0) + (k.impressions_search || 0),
    0,
  );
  const previousImpressions = previousKPIs.reduce(
    (sum, k) => sum + (k.impressions_maps || 0) + (k.impressions_search || 0),
    0,
  );
  const impressionTrend = calculateTrend(
    recentImpressions,
    previousImpressions,
  );

  // Calculate health score (0-100)
  const ratingNorm = Math.min((avgRating / 5) * 100, 100);
  const replyRateNorm = replyRate;
  const healthScore = Math.round((ratingNorm + replyRateNorm) / 2);
  const healthTrend = impressionTrend * 0.5;

  // Locations with metrics
  const locationsWithMetrics: LocationWithMetrics[] = locations.map((loc) => {
    const locationKPIs = kpis.filter((k) => k.location_id === loc.location_id);
    const locationReviews = reviews.filter(
      (r) => r.location_id === loc.location_id,
    );

    const totalImpressions = locationKPIs.reduce(
      (sum, k) => sum + (k.impressions_maps || 0) + (k.impressions_search || 0),
      0,
    );
    const totalEngagement = locationKPIs.reduce(
      (sum, k) =>
        sum +
        (k.phone_calls || 0) +
        (k.direction_requests || 0) +
        (k.website_clicks || 0),
      0,
    );
    const replyRate =
      locationReviews.length > 0
        ? (locationReviews.filter((r) => r.has_reply).length /
            locationReviews.length) *
          100
        : 0;

    return {
      ...loc,
      totalImpressions,
      totalEngagement,
      replyRate,
      kpis: locationKPIs,
      reviews: locationReviews,
    };
  });

  // At-risk locations sorted by lowest rating or lowest engagement trend
  const atRiskLocations = [...locationsWithMetrics]
    .sort((a, b) => {
      const aRisk = a.average_rating + (a.replyRate || 0) / 100;
      const bRisk = b.average_rating + (b.replyRate || 0) / 100;
      return aRisk - bRisk;
    })
    .slice(0, 5);

  return {
    avgRating,
    totalReviews,
    replyRate,
    totalImpressions,
    totalEngagement,
    impressionTrend,
    healthScore,
    healthTrend,
    atRiskLocations,
    locationsWithMetrics,
  };
}

function generateInsights(
  locations: Location[],
  reviews: Review[],
  kpis: KPI[],
) {
  const insights = {
    summary: [] as string[],
    actions: [] as Array<{
      title: string;
      description: string;
      priority: "high" | "medium" | "low";
    }>,
  };

  // Summary insights
  const lowRatingCount = locations.filter(
    (loc) => loc.average_rating < 4.0,
  ).length;
  const lowRatingPct = Math.round((lowRatingCount / locations.length) * 100);
  insights.summary.push(`${lowRatingPct}% of locations have ratings below 4.0`);

  const totalReviews = reviews.length;
  const repliedReviews = reviews.filter((r) => r.has_reply).length;
  const networkReplyRate = Math.round(
    (repliedReviews / totalReviews) * 100 || 0,
  );
  insights.summary.push(`Network reply rate is ${networkReplyRate}%`);

  const midPoint = Math.floor(kpis.length / 2);
  const recentKPIs = kpis.slice(midPoint);
  const previousKPIs = kpis.slice(0, midPoint);

  const recentEngagement = recentKPIs.reduce(
    (sum, k) =>
      sum +
      (k.phone_calls || 0) +
      (k.direction_requests || 0) +
      (k.website_clicks || 0),
    0,
  );
  const previousEngagement = previousKPIs.reduce(
    (sum, k) =>
      sum +
      (k.phone_calls || 0) +
      (k.direction_requests || 0) +
      (k.website_clicks || 0),
    0,
  );
  const engagementTrend = calculateTrend(recentEngagement, previousEngagement);
  const trendLabel = engagementTrend >= 0 ? "increased" : "decreased";
  insights.summary.push(
    `Engagement ${trendLabel} ${Math.abs(engagementTrend).toFixed(1)}%`,
  );

  // Recommended actions
  if (networkReplyRate < 40) {
    insights.actions.push({
      title: "Improve Response Rate",
      description: `Current reply rate is only ${networkReplyRate}%. Implement a system to respond to all reviews within 48 hours.`,
      priority: "high",
    });
  }

  if (engagementTrend < -10) {
    insights.actions.push({
      title: "Launch Marketing Push",
      description:
        "Engagement has declined. Consider increasing marketing efforts or promotions to boost customer interactions.",
      priority: "high",
    });
  }

  const criticalLocations = locations.filter(
    (loc) => loc.average_rating < 3.5,
  ).length;
  if (criticalLocations > 0) {
    insights.actions.push({
      title: "Operational Audit Required",
      description: `${criticalLocations} location(s) have ratings below 3.5. Conduct an audit and implement corrective measures.`,
      priority: "high",
    });
  }

  // Low priority actions for positive metrics
  if (networkReplyRate >= 70) {
    insights.actions.push({
      title: "Maintain Engagement Excellence",
      description:
        "Your reply rate is excellent. Continue this best practice across all locations.",
      priority: "low",
    });
  }

  if (engagementTrend > 15) {
    insights.actions.push({
      title: "Capitalize on Momentum",
      description:
        "Engagement is trending strongly positive. Document what's working and replicate across underperforming locations.",
      priority: "low",
    });
  }

  return insights;
}

function getHealthStatus(score: number): string {
  if (score >= 80) return "Healthy";
  if (score >= 60) return "Moderate Risk";
  return "Critical";
}

interface HealthScoreCircleProps {
  score: number;
}

function HealthScoreCircle({ score }: HealthScoreCircleProps) {
  const circumference = 2 * Math.PI * 45; // radius 45
  const strokeDashoffset = circumference - (score / 100) * circumference;
  const color =
    score >= 80
      ? "#10b981" // emerald
      : score >= 60
        ? "#f59e0b" // amber
        : "#ef4444"; // red

  return (
    <div className="shrink-0 flex items-center justify-center">
      <div className="relative w-40 h-40">
        <svg
          className="transform -rotate-90"
          width="160"
          height="160"
          viewBox="0 0 160 160"
        >
          <circle
            cx="80"
            cy="80"
            r="45"
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            className="text-muted"
          />
          <circle
            cx="80"
            cy="80"
            r="45"
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-500"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold text-foreground">{score}</span>
          <span className="text-xs text-muted-foreground">/ 100</span>
        </div>
      </div>
    </div>
  );
}

interface MetricBadgeProps {
  label: string;
  value: string;
  variant?: "default" | "warning" | "destructive";
}

function MetricBadge({ label, value, variant = "default" }: MetricBadgeProps) {
  const variantClasses = {
    default: "bg-muted border-border text-foreground",
    warning: "bg-yellow-950/30 border-yellow-500/30 text-yellow-200",
    destructive: "bg-red-950/30 border-red-500/30 text-red-200",
  };

  return (
    <div
      className={`flex flex-col items-center px-1.5 lg:px-3 py-1 lg:py-2 rounded-lg border text-center ${variantClasses[variant]}`}
    >
      <p className="text-[8px] lg:text-xs text-muted-foreground">{label}</p>
      <p className="text-[10px] lg:text-sm font-semibold">{value}</p>
    </div>
  );
}
