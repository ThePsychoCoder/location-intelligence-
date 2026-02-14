"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { Location, Review, KPI, LocationWithMetrics } from "@/lib/types";
import { supabase } from "@/lib/supabase";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartDetailModal } from "@/components/dashboard/ChartDetailModal";
import { LocationDetailModal } from "@/components/dashboard/LocationDetailModal";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

const WeeklyPerformanceTrendsChart = dynamic(
  () => import("@/components/dashboard/WeeklyPerformanceTrendsChart"),
  { ssr: false },
);

export default function AnalyticsPage() {
  const [locations, setLocations] = useState<Location[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [kpis, setKPIs] = useState<KPI[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeChart, setActiveChart] = useState<string | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<{
    type: "location" | "city";
    data: Location | null;
    cityName?: string;
  } | null>(null);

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
        .select("*")
        .order("week_start", { ascending: true });

      if (kpisError) throw kpisError;
      console.log(kpisData);

      setLocations(locationsData || []);
      setReviews(reviewsData || []);
      setKPIs(kpisData || []);
      setLoading(false);
    } catch (error) {
      console.error("Error loading data:", error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-accent border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-muted-foreground font-medium">
            Loading Analytics...
          </p>
        </div>
      </div>
    );
  }

  if (kpis.length === 0) {
    return (
      <div className="px-4 md:px-6 lg:px-10 py-6 md:py-10 w-full">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">
            Analytics
          </h1>
          <p className="text-xs md:text-sm text-muted-foreground mt-4">
            No KPI data available. Please check back later.
          </p>
        </div>
      </div>
    );
  }

  // All computations happen AFTER loading guard and data presence check
  const weeklyKPIs = new Map<
    string,
    { impressions: number; engagement: number }
  >();

  kpis.forEach((kpi) => {
    const week = kpi.week_start;
    const existing = weeklyKPIs.get(week) || { impressions: 0, engagement: 0 };

    const totalImpressions =
      (kpi.impressions_maps || 0) + (kpi.impressions_search || 0);
    const totalEngagement =
      (kpi.phone_calls || 0) +
      (kpi.direction_requests || 0) +
      (kpi.website_clicks || 0) +
      (kpi.bookings || 0);

    weeklyKPIs.set(week, {
      impressions: existing.impressions + totalImpressions,
      engagement: existing.engagement + totalEngagement,
    });
  });

  const transformedData = Array.from(weeklyKPIs.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([week, totals]) => ({
      week,
      impressions: Math.round(totals.impressions / 1000),
      engagement: Math.round(totals.engagement / 100),
    }));

  const formattedModalData = transformedData.map((item) => ({
    ...item,
    timestamp: new Date(item.week).getTime(),
  }));

  const analytics = computeAnalytics(locations, reviews, kpis);

  console.log("Rating Distribution:", analytics.ratingDistribution);
  console.log("Risk Matrix:", analytics.riskMatrixData);
  console.log("Sentiment Trend:", analytics.sentimentTrend);

  return (
    <div className="px-2 lg:px-10 py-4 lg:py-10 w-full">
      <div className="max-w-7xl mx-auto space-y-4 lg:space-y-10">
        <section>
          <div>
            <h1 className="text-xl lg:text-3xl font-bold text-foreground">
              Analytics
            </h1>
            <p className="text-xs lg:text-base text-muted-foreground mt-0.5 lg:mt-1">
              Deep dive into detailed performance metrics
            </p>
          </div>
        </section>

        <section>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 lg:gap-8 items-stretch\">
            {transformedData.length > 0 && (
              <WeeklyPerformanceTrendsChart
                transformedData={transformedData}
                onTitleClick={() => setActiveChart("weekly")}
                titleClassName="cursor-pointer hover:text-accent transition"
              />
            )}
            {analytics.ratingDistribution.length > 0 && (
              <Card className="bg-card border border-border rounded-2xl p-4 md:p-6 shadow-sm flex flex-col">
                <CardHeader>
                  <CardTitle
                    className="cursor-pointer hover:text-accent transition"
                    onClick={() => setActiveChart("rating")}
                  >
                    Rating Distribution
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-2 flex-1">
                  <div className="overflow-x-auto">
                    <BarChart
                      width={800}
                      height={350}
                      data={analytics.ratingDistribution}
                    >
                      <CartesianGrid stroke="#27272a" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="value" fill="#3b82f6" />
                    </BarChart>
                  </div>
                </CardContent>
              </Card>
            )}
            {analytics.riskMatrixData.length > 0 && (
              <Card className="bg-card border border-border rounded-2xl p-4 md:p-6 shadow-sm flex flex-col">
                <CardHeader>
                  <CardTitle
                    className="cursor-pointer hover:text-accent transition"
                    onClick={() => setActiveChart("risk")}
                  >
                    Engagement vs Rating Risk Matrix
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-2 flex-1">
                  <div className="overflow-x-auto">
                    <ScatterChart width={800} height={350}>
                      <CartesianGrid stroke="#27272a" />
                      <XAxis
                        type="number"
                        dataKey="engagement"
                        name="Engagement"
                      />
                      <YAxis
                        type="number"
                        dataKey="rating"
                        domain={[0, 5]}
                        name="Rating"
                      />
                      <Tooltip />
                      <Scatter data={analytics.riskMatrixData} fill="#3b82f6" />
                    </ScatterChart>
                  </div>
                </CardContent>
              </Card>
            )}
            {analytics.sentimentTrend.length > 0 && (
              <Card className="bg-card border border-border rounded-2xl p-4 md:p-6 shadow-sm flex flex-col">
                <CardHeader>
                  <CardTitle
                    className="cursor-pointer hover:text-accent transition"
                    onClick={() => setActiveChart("sentiment")}
                  >
                    Review Sentiment Trend
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-2 flex-1">
                  <div className="overflow-x-auto">
                    <LineChart
                      width={800}
                      height={350}
                      data={analytics.sentimentTrend}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                      <XAxis dataKey="date" stroke="#9ca3af" />
                      <YAxis stroke="#9ca3af" />
                      <Tooltip />
                      <Line
                        type="monotone"
                        dataKey="positive"
                        stroke="#10b981"
                        strokeWidth={2}
                      />
                      <Line
                        type="monotone"
                        dataKey="neutral"
                        stroke="#f59e0b"
                        strokeWidth={2}
                      />
                      <Line
                        type="monotone"
                        dataKey="negative"
                        stroke="#ef4444"
                        strokeWidth={2}
                      />
                    </LineChart>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </section>

        <section>
          {analytics.cityPerformance.length > 0 && (
            <Card className="bg-card border border-border rounded-2xl p-4 md:p-6 shadow-sm">
              <CardHeader>
                <CardTitle>City Performance Comparison (Avg Rating)</CardTitle>
              </CardHeader>
              <CardContent className="pt-2">
                <div className="overflow-x-auto">
                  <BarChart
                    width={800}
                    height={350}
                    data={analytics.cityPerformance}
                  >
                    <CartesianGrid stroke="#27272a" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar
                      dataKey="avgRating"
                      fill="#3b82f6"
                      cursor="pointer"
                      onClick={(data) => {
                        const cityName = data.name;
                        const cityLocation = locations.find(
                          (l) => l.city === cityName,
                        );
                        if (cityLocation) {
                          setSelectedLocation({
                            type: "city",
                            data: cityLocation,
                            cityName,
                          });
                        }
                      }}
                    />
                  </BarChart>
                </div>
              </CardContent>
            </Card>
          )}
        </section>

        <section>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
            {analytics.topLocations.length > 0 && (
              <Card className="bg-card border border-border rounded-2xl p-4 md:p-6 shadow-sm flex flex-col">
                <CardHeader>
                  <CardTitle>Top 10 Locations by Engagement</CardTitle>
                </CardHeader>
                <CardContent className="pt-2 flex-1">
                  <div className="overflow-x-auto">
                    <BarChart
                      width={800}
                      height={350}
                      data={analytics.topLocations}
                    >
                      <CartesianGrid stroke="#27272a" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar
                        dataKey="engagement"
                        fill="#10b981"
                        cursor="pointer"
                        onClick={(data) => {
                          const storeCode = data.name;
                          const location = locations.find(
                            (l) => l.store_code === storeCode,
                          );
                          if (location) {
                            setSelectedLocation({
                              type: "location",
                              data: location,
                            });
                          }
                        }}
                      />
                    </BarChart>
                  </div>
                </CardContent>
              </Card>
            )}
            {analytics.lowRatedLocations.length > 0 && (
              <Card className="bg-card border border-border rounded-2xl p-4 md:p-6 shadow-sm flex flex-col">
                <CardHeader>
                  <CardTitle>
                    Locations Needing Attention (Low Ratings)
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-2 flex-1">
                  <div className="overflow-x-auto">
                    <BarChart
                      width={800}
                      height={350}
                      data={analytics.lowRatedLocations}
                    >
                      <CartesianGrid stroke="#27272a" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar
                        dataKey="rating"
                        fill="#ef4444"
                        cursor="pointer"
                        onClick={(data) => {
                          const storeCode = data.name;
                          const location = locations.find(
                            (l) => l.store_code === storeCode,
                          );
                          if (location) {
                            setSelectedLocation({
                              type: "location",
                              data: location,
                            });
                          }
                        }}
                      />
                    </BarChart>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </section>

        <section className="mt-8 pt-8 border-t border-border">
          <p className="text-xs text-muted-foreground text-center">
            Analyzing {locations.length} locations • {reviews.length} reviews •{" "}
            {kpis.length} records
          </p>
        </section>

        <ChartDetailModal
          open={activeChart === "weekly"}
          onOpenChange={() => setActiveChart(null)}
          title="Weekly Performance Trends"
          description="Shows aggregated weekly impressions and engagement across all locations."
          businessInsight="Helps identify growth patterns and engagement efficiency over time."
          dataSource="Supabase table: kpis (impressions_maps, impressions_search, phone_calls, direction_requests, website_clicks)"
          calculationLogic="Impressions = maps + search. Engagement = phone_calls + direction_requests + website_clicks. Data grouped by week_start."
          technicalDetails="This chart uses Recharts LineChart with two monotone lines. Data is grouped by week_start. Data transformation happens inside computeAnalytics."
          summaryStats={[
            { label: "Total Weeks", value: transformedData.length },
            {
              label: "Peak Impressions",
              value: Math.max(...transformedData.map((d) => d.impressions)),
            },
            {
              label: "Peak Engagement",
              value: Math.max(...transformedData.map((d) => d.engagement)),
            },
            {
              label: "Latest Week",
              value: new Date(
                transformedData[transformedData.length - 1]?.week,
              ).toLocaleDateString("en-US", {
                month: "short",
                day: "2-digit",
                year: "numeric",
              }),
            },
          ]}
        >
          <LineChart
            width={900}
            height={500}
            data={formattedModalData}
            margin={{ top: 20, right: 40, left: 30, bottom: 30 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="timestamp"
              type="number"
              scale="time"
              domain={["auto", "auto"]}
              interval={0}
              tickMargin={10}
              padding={{ left: 20, right: 20 }}
              tickLine={false}
              axisLine={{ stroke: "#666" }}
              tickFormatter={(value) =>
                new Date(value).toLocaleDateString("en-US", {
                  month: "short",
                  day: "2-digit",
                })
              }
            />
            <YAxis tickMargin={10} />
            <Tooltip
              cursor={{ stroke: "#8884d8", strokeWidth: 1 }}
              wrapperStyle={{ pointerEvents: "none" }}
              labelFormatter={(value) =>
                new Date(value).toLocaleDateString("en-US", {
                  month: "short",
                  day: "2-digit",
                  year: "numeric",
                })
              }
            />
            <Line type="monotone" dataKey="impressions" stroke="#3b82f6" />
            <Line type="monotone" dataKey="engagement" stroke="#10b981" />
          </LineChart>
        </ChartDetailModal>

        <ChartDetailModal
          open={activeChart === "rating"}
          onOpenChange={() => setActiveChart(null)}
          title="Rating Distribution"
          description="Shows the distribution of locations across different rating categories (1-5 stars)."
          businessInsight="Identifies the quality spread of locations. A higher concentration of 4-5 star locations indicates strong overall performance."
          dataSource="Supabase table: locations (average_rating field)"
          calculationLogic="Locations are bucketed by rounded average rating (1-5 stars). Count of locations in each bucket is calculated."
          technicalDetails="Uses Recharts BarChart component. Data is statically computed from location ratings and grouped into 5 buckets."
          summaryStats={[
            { label: "Total Locations", value: locations.length },
            {
              label: "5-Star Locations",
              value: locations.filter((l) => Math.round(l.average_rating) === 5)
                .length,
            },
            {
              label: "Average Rating",
              value: (
                locations.reduce((sum, l) => sum + l.average_rating, 0) /
                locations.length
              ).toFixed(2),
            },
            {
              label: "Low-Rated (<3)",
              value: locations.filter((l) => l.average_rating < 3).length,
            },
          ]}
        >
          <BarChart
            width={900}
            height={500}
            data={analytics.ratingDistribution}
            margin={{ top: 20, right: 40, left: 30, bottom: 30 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" tickMargin={10} />
            <YAxis tickMargin={10} />
            <Tooltip
              cursor={{ fill: "rgba(59, 130, 246, 0.1)" }}
              wrapperStyle={{ pointerEvents: "none" }}
            />
            <Bar dataKey="value" fill="#3b82f6" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ChartDetailModal>

        <ChartDetailModal
          open={activeChart === "risk"}
          onOpenChange={() => setActiveChart(null)}
          title="Engagement vs Rating Risk Matrix"
          description="Scatter plot showing the relationship between customer engagement and average rating for each location."
          businessInsight="Locations with high engagement but low ratings need immediate attention. Low engagement with high ratings indicates untapped potential."
          dataSource="Supabase tables: locations (average_rating), kpis (aggregated phone_calls, direction_requests, website_clicks, bookings)"
          calculationLogic="X-axis: Total engagement per location (sum of all interaction KPIs). Y-axis: Average rating. Limited to top 50 locations by engagement."
          technicalDetails="Uses Recharts ScatterChart. Each point represents one location. Data is filtered to show only locations with engagement > 0."
          summaryStats={[
            {
              label: "Locations Analyzed",
              value: analytics.riskMatrixData.length,
            },
            {
              label: "High Risk",
              value: analytics.riskMatrixData.filter(
                (d) => d.rating < 3 && d.engagement > 500,
              ).length,
            },
            {
              label: "Top Performers",
              value: analytics.riskMatrixData.filter(
                (d) => d.rating >= 4.5 && d.engagement > 1000,
              ).length,
            },
            {
              label: "Avg Engagement",
              value: Math.round(
                analytics.riskMatrixData.reduce(
                  (sum, d) => sum + d.engagement,
                  0,
                ) / analytics.riskMatrixData.length,
              ),
            },
          ]}
        >
          <ScatterChart
            width={900}
            height={500}
            margin={{ top: 20, right: 40, left: 30, bottom: 30 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              type="number"
              dataKey="engagement"
              name="Engagement"
              tickMargin={10}
              label={{
                value: "Total Engagement",
                position: "insideBottom",
                offset: -10,
              }}
            />
            <YAxis
              type="number"
              dataKey="rating"
              domain={[0, 5]}
              name="Rating"
              tickMargin={10}
              label={{
                value: "Average Rating",
                angle: -90,
                position: "insideLeft",
              }}
            />
            <Tooltip
              cursor={{ strokeDasharray: "3 3" }}
              wrapperStyle={{ pointerEvents: "none" }}
            />
            <Scatter data={analytics.riskMatrixData} fill="#3b82f6" />
          </ScatterChart>
        </ChartDetailModal>

        <ChartDetailModal
          open={activeChart === "sentiment"}
          onOpenChange={() => setActiveChart(null)}
          title="Review Sentiment Trend"
          description="Shows the trend of positive, neutral, and negative reviews over time, grouped by week."
          businessInsight="Track customer sentiment evolution. Increasing negative reviews indicate declining satisfaction that needs immediate action."
          dataSource="Supabase table: reviews (rating, review_date). Positive: 4-5 stars, Neutral: 3 stars, Negative: 1-2 stars."
          calculationLogic="Reviews are grouped by week start date. Each review is categorized: rating ≥4 = positive, rating = 3 = neutral, rating <3 = negative."
          technicalDetails="Uses Recharts LineChart with three lines. Time-series data derived from review dates. Week calculation uses ISO week start (Sunday)."
          summaryStats={[
            { label: "Total Reviews", value: reviews.length },
            {
              label: "Positive Reviews",
              value: reviews.filter((r) => r.rating >= 4).length,
            },
            {
              label: "Negative Reviews",
              value: reviews.filter((r) => r.rating < 3).length,
            },
            {
              label: "Sentiment Score",
              value: `${((reviews.filter((r) => r.rating >= 4).length / reviews.length) * 100).toFixed(1)}%`,
            },
          ]}
        >
          <LineChart
            width={900}
            height={500}
            data={analytics.sentimentTrend}
            margin={{ top: 20, right: 40, left: 30, bottom: 30 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" tickMargin={10} />
            <YAxis tickMargin={10} />
            <Tooltip
              cursor={{ stroke: "#8884d8", strokeWidth: 1 }}
              wrapperStyle={{ pointerEvents: "none" }}
            />
            <Line
              type="monotone"
              dataKey="positive"
              stroke="#10b981"
              strokeWidth={3}
              name="Positive"
            />
            <Line
              type="monotone"
              dataKey="neutral"
              stroke="#f59e0b"
              strokeWidth={3}
              name="Neutral"
            />
            <Line
              type="monotone"
              dataKey="negative"
              stroke="#ef4444"
              strokeWidth={3}
              name="Negative"
            />
          </LineChart>
        </ChartDetailModal>

        <LocationDetailModal
          open={selectedLocation !== null}
          onOpenChange={(open) => {
            if (!open) setSelectedLocation(null);
          }}
          location={selectedLocation?.data || null}
          reviews={reviews}
          kpis={kpis}
          type={selectedLocation?.type || "location"}
          cityLocations={
            selectedLocation?.type === "city" && selectedLocation?.cityName
              ? locations.filter((l) => l.city === selectedLocation.cityName)
              : []
          }
          allLocations={locations}
        />
      </div>
    </div>
  );
}

function computeAnalytics(
  locations: Location[],
  reviews: Review[],
  kpis: KPI[],
) {
  // Weekly trends
  const weeklyData = new Map<
    string,
    { impressions: number; engagement: number }
  >();
  kpis.forEach((kpi) => {
    const week = kpi.week_start;
    if (!weeklyData.has(week)) {
      weeklyData.set(week, { impressions: 0, engagement: 0 });
    }
    const data = weeklyData.get(week)!;
    data.impressions +=
      (kpi.impressions_maps || 0) + (kpi.impressions_search || 0);
    data.engagement +=
      (kpi.phone_calls || 0) +
      (kpi.direction_requests || 0) +
      (kpi.website_clicks || 0) +
      (kpi.bookings || 0);
  });

  const weeklyTrends = Array.from(weeklyData.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, data]) => ({
      date: new Date(date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      }),
      impressions: Math.round(data.impressions / 1000),
      engagement: Math.round(data.engagement / 10),
    }));

  // Rating distribution
  const ratingBuckets = {
    "5 Stars": 0,
    "4 Stars": 0,
    "3 Stars": 0,
    "2 Stars": 0,
    "1 Star": 0,
  };
  locations.forEach((loc) => {
    const rating = Math.round(loc.average_rating);
    if (rating === 5) ratingBuckets["5 Stars"]++;
    else if (rating === 4) ratingBuckets["4 Stars"]++;
    else if (rating === 3) ratingBuckets["3 Stars"]++;
    else if (rating === 2) ratingBuckets["2 Stars"]++;
    else ratingBuckets["1 Star"]++;
  });

  const ratingDistribution = Object.entries(ratingBuckets).map(
    ([name, value]) => ({
      name,
      value,
    }),
  );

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
        (k.website_clicks || 0) +
        (k.bookings || 0),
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

  // Risk matrix data (engagement vs rating)
  const riskMatrixData = locationsWithMetrics
    .filter((loc) => (loc.totalEngagement || 0) > 0)
    .map((loc) => ({
      engagement: loc.totalEngagement || 0,
      rating: loc.average_rating,
      name: loc.store_code,
    }))
    .slice(0, 50);

  // Sentiment trend (derive from review patterns)
  function getWeekStart(dateString: string) {
    const d = new Date(dateString);
    const day = d.getDay();
    const diff = d.getDate() - day;
    return new Date(d.setDate(diff)).toISOString().split("T")[0];
  }

  const sentimentByWeek = new Map<
    string,
    { positive: number; neutral: number; negative: number }
  >();
  reviews.forEach((review) => {
    const week = getWeekStart(review.review_date);
    if (!sentimentByWeek.has(week)) {
      sentimentByWeek.set(week, { positive: 0, neutral: 0, negative: 0 });
    }

    const data = sentimentByWeek.get(week)!;
    if (review.rating >= 4) data.positive++;
    else if (review.rating >= 3) data.neutral++;
    else data.negative++;
  });

  const sentimentTrend = Array.from(sentimentByWeek.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, data]) => ({
      date,
      positive: data.positive,
      neutral: data.neutral,
      negative: data.negative,
    }));

  // City performance
  const cityPerformance = new Map<
    string,
    {
      ratings: number[];
      count: number;
      engagement: number;
    }
  >();
  locationsWithMetrics.forEach((loc) => {
    const city = loc.city || "Unknown";
    if (!cityPerformance.has(city)) {
      cityPerformance.set(city, { ratings: [], count: 0, engagement: 0 });
    }
    const data = cityPerformance.get(city)!;
    data.ratings.push(loc.average_rating);
    data.count++;
    data.engagement += loc.totalEngagement || 0;
  });

  const cityPerformanceData = Array.from(cityPerformance.entries())
    .map(([city, data]) => ({
      name: city,
      avgRating:
        data.ratings.reduce((a, b) => a + b, 0) / data.ratings.length || 0,
      count: data.count,
      engagement: Math.round(data.engagement / data.count),
    }))
    .sort((a, b) => b.avgRating - a.avgRating)
    .slice(0, 15);

  // Top locations by engagement
  const topLocations = [...locationsWithMetrics]
    .sort((a, b) => (b.totalEngagement || 0) - (a.totalEngagement || 0))
    .slice(0, 10)
    .map((loc) => ({
      name: loc.store_code,
      engagement: loc.totalEngagement || 0,
    }));

  // Low rated locations
  const lowRatedLocations = [...locations]
    .sort((a, b) => a.average_rating - b.average_rating)
    .slice(0, 10)
    .map((loc) => ({
      name: loc.store_code,
      rating: loc.average_rating,
    }));

  console.log("Risk Matrix Data:", riskMatrixData);
  console.log("Sentiment Trend:", sentimentTrend);
  console.log("Rating Distribution:", ratingDistribution);

  return {
    weeklyTrends,
    ratingDistribution,
    riskMatrixData,
    sentimentTrend,
    cityPerformance: cityPerformanceData,
    topLocations,
    lowRatedLocations,
  };
}
