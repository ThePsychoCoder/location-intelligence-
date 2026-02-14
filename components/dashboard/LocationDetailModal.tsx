"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Location, Review, KPI } from "@/lib/types";

interface LocationDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  location: Location | null;
  reviews: Review[];
  kpis: KPI[];
  type: "location" | "city";
  cityLocations?: Location[];
  allLocations?: Location[];
}

export function LocationDetailModal({
  open,
  onOpenChange,
  location,
  reviews,
  kpis,
  type,
  cityLocations = [],
  allLocations = [],
}: LocationDetailModalProps) {
  if (!location && type === "location") return null;

  const locationsToAnalyze = type === "city" ? cityLocations : [location!];
  const locationIds = locationsToAnalyze.map((l) => l.location_id);

  // Filter data for these locations
  const relevantReviews = reviews.filter((r) =>
    locationIds.includes(r.location_id),
  );
  const relevantKpis = kpis.filter((k) => locationIds.includes(k.location_id));

  // Calculate metrics
  const totalImpressions = relevantKpis.reduce(
    (sum, k) => sum + k.impressions_maps + k.impressions_search,
    0,
  );
  const totalEngagement = relevantKpis.reduce(
    (sum, k) => sum + k.phone_calls + k.direction_requests + k.website_clicks,
    0,
  );
  const avgRating =
    locationsToAnalyze.reduce((sum, l) => sum + l.average_rating, 0) /
    locationsToAnalyze.length;
  const totalReviews = relevantReviews.length;
  const repliedReviews = relevantReviews.filter((r) => r.has_reply).length;
  const replyRate =
    totalReviews > 0 ? ((repliedReviews / totalReviews) * 100).toFixed(1) : "0";

  // Sentiment breakdown
  const positive = relevantReviews.filter((r) => r.rating >= 4).length;
  const neutral = relevantReviews.filter((r) => r.rating === 3).length;
  const negative = relevantReviews.filter((r) => r.rating <= 2).length;

  // Detailed engagement breakdown
  const totalPhoneCalls = relevantKpis.reduce(
    (sum, k) => sum + k.phone_calls,
    0,
  );
  const totalDirections = relevantKpis.reduce(
    (sum, k) => sum + k.direction_requests,
    0,
  );
  const totalWebsiteClicks = relevantKpis.reduce(
    (sum, k) => sum + k.website_clicks,
    0,
  );
  const totalBookings = relevantKpis.reduce((sum, k) => sum + k.bookings, 0);
  const totalMapsImpressions = relevantKpis.reduce(
    (sum, k) => sum + k.impressions_maps,
    0,
  );
  const totalSearchImpressions = relevantKpis.reduce(
    (sum, k) => sum + k.impressions_search,
    0,
  );

  // Recent reviews (last 5)
  const recentReviews = relevantReviews
    .sort(
      (a, b) =>
        new Date(b.review_date).getTime() - new Date(a.review_date).getTime(),
    )
    .slice(0, 5);

  const title =
    type === "city"
      ? `${location?.city || "City"} - Performance Overview`
      : location?.name || "Location Details";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="fixed top-[50%] left-[50%] translate-x-[-50%] translate-y-[-50%] w-[90vw] max-w-4xl max-h-[85vh] overflow-y-auto bg-background border border-border rounded-2xl p-4 md:p-10">
        <DialogHeader>
          <DialogTitle className="text-xl md:text-2xl font-bold">
            {title}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 md:space-y-8 mt-4 md:mt-6">
          {/* Basic Info */}
          <section>
            <h3 className="text-base md:text-lg font-semibold mb-3 md:mb-4">
              Basic Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="bg-muted/30">
                <CardContent className="p-4">
                  <p className="text-sm text-muted-foreground mb-1">
                    {type === "city" ? "City" : "Full Name"}
                  </p>
                  <p className="text-lg font-semibold">
                    {type === "city" ? location?.city : location?.name}
                  </p>
                </CardContent>
              </Card>

              {type === "location" && location && (
                <>
                  <Card className="bg-muted/30">
                    <CardContent className="p-4">
                      <p className="text-sm text-muted-foreground mb-1">
                        Store Code
                      </p>
                      <p className="text-lg font-semibold">
                        {location.store_code}
                      </p>
                    </CardContent>
                  </Card>
                  <Card className="bg-muted/30">
                    <CardContent className="p-4">
                      <p className="text-sm text-muted-foreground mb-1">
                        Address
                      </p>
                      <p className="text-sm font-medium">{location.address}</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-muted/30">
                    <CardContent className="p-4">
                      <p className="text-sm text-muted-foreground mb-1">
                        Category
                      </p>
                      <p className="text-sm font-medium">
                        {location.primary_category}
                      </p>
                    </CardContent>
                  </Card>
                  <Card className="bg-muted/30">
                    <CardContent className="p-4">
                      <p className="text-sm text-muted-foreground mb-1">
                        Phone
                      </p>
                      <p className="text-sm font-medium">{location.phone}</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-muted/30">
                    <CardContent className="p-4">
                      <p className="text-sm text-muted-foreground mb-1">
                        Website
                      </p>
                      <p className="text-sm font-medium truncate">
                        {location.website || "N/A"}
                      </p>
                    </CardContent>
                  </Card>
                </>
              )}

              {type === "city" && (
                <>
                  <Card className="bg-muted/30">
                    <CardContent className="p-4">
                      <p className="text-sm text-muted-foreground mb-1">
                        State
                      </p>
                      <p className="text-lg font-semibold">{location?.state}</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-muted/30">
                    <CardContent className="p-4">
                      <p className="text-sm text-muted-foreground mb-1">
                        Total Locations
                      </p>
                      <p className="text-lg font-semibold">
                        {cityLocations.length}
                      </p>
                    </CardContent>
                  </Card>
                </>
              )}
            </div>
          </section>

          {/* Performance Metrics */}
          <section>
            <h3 className="text-base md:text-lg font-semibold mb-3 md:mb-4">
              Performance Metrics
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <Card className="bg-muted/30">
                <CardContent className="p-4 text-center">
                  <p className="text-sm text-muted-foreground mb-1">
                    Avg Rating
                  </p>
                  <p className="text-2xl font-bold text-yellow-500">
                    {avgRating.toFixed(2)}
                  </p>
                </CardContent>
              </Card>
              <Card className="bg-muted/30">
                <CardContent className="p-4 text-center">
                  <p className="text-sm text-muted-foreground mb-1">
                    Total Reviews
                  </p>
                  <p className="text-2xl font-bold">{totalReviews}</p>
                </CardContent>
              </Card>
              <Card className="bg-muted/30">
                <CardContent className="p-4 text-center">
                  <p className="text-sm text-muted-foreground mb-1">
                    Reply Rate
                  </p>
                  <p className="text-2xl font-bold text-blue-500">
                    {replyRate}%
                  </p>
                </CardContent>
              </Card>
              <Card className="bg-muted/30">
                <CardContent className="p-4 text-center">
                  <p className="text-sm text-muted-foreground mb-1">
                    Impressions
                  </p>
                  <p className="text-2xl font-bold">
                    {totalImpressions.toLocaleString()}
                  </p>
                </CardContent>
              </Card>
              <Card className="bg-muted/30">
                <CardContent className="p-4 text-center">
                  <p className="text-sm text-muted-foreground mb-1">
                    Engagement
                  </p>
                  <p className="text-2xl font-bold">
                    {totalEngagement.toLocaleString()}
                  </p>
                </CardContent>
              </Card>
              <Card className="bg-muted/30">
                <CardContent className="p-4 text-center">
                  <p className="text-sm text-muted-foreground mb-1">Verified</p>
                  <p className="text-2xl font-bold">
                    {type === "location" && location?.is_verified
                      ? "✓"
                      : type === "city"
                        ? `${cityLocations.filter((l) => l.is_verified).length}/${cityLocations.length}`
                        : "✗"}
                  </p>
                </CardContent>
              </Card>
            </div>
          </section>

          {/* Sentiment Breakdown */}
          <section>
            <h3 className="text-base md:text-lg font-semibold mb-3 md:mb-4">
              Sentiment Breakdown
            </h3>
            <div className="grid grid-cols-3 gap-4">
              <Card className="bg-green-500/10 border-green-500/20">
                <CardContent className="p-4 text-center">
                  <p className="text-sm text-muted-foreground mb-1">Positive</p>
                  <p className="text-2xl font-bold text-green-500">
                    {positive}
                  </p>
                  <p className="text-xs text-muted-foreground">(4-5 stars)</p>
                </CardContent>
              </Card>
              <Card className="bg-yellow-500/10 border-yellow-500/20">
                <CardContent className="p-4 text-center">
                  <p className="text-sm text-muted-foreground mb-1">Neutral</p>
                  <p className="text-2xl font-bold text-yellow-500">
                    {neutral}
                  </p>
                  <p className="text-xs text-muted-foreground">(3 stars)</p>
                </CardContent>
              </Card>
              <Card className="bg-red-500/10 border-red-500/20">
                <CardContent className="p-4 text-center">
                  <p className="text-sm text-muted-foreground mb-1">Negative</p>
                  <p className="text-2xl font-bold text-red-500">{negative}</p>
                  <p className="text-xs text-muted-foreground">(1-2 stars)</p>
                </CardContent>
              </Card>
            </div>
          </section>

          {/* Engagement Breakdown */}
          <section>
            <h3 className="text-base md:text-lg font-semibold mb-3 md:mb-4">
              Engagement Breakdown
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card className="bg-blue-500/10 border-blue-500/20">
                <CardContent className="p-4 text-center">
                  <p className="text-sm text-muted-foreground mb-1">
                    Phone Calls
                  </p>
                  <p className="text-2xl font-bold text-blue-500">
                    {totalPhoneCalls.toLocaleString()}
                  </p>
                </CardContent>
              </Card>
              <Card className="bg-purple-500/10 border-purple-500/20">
                <CardContent className="p-4 text-center">
                  <p className="text-sm text-muted-foreground mb-1">
                    Directions
                  </p>
                  <p className="text-2xl font-bold text-purple-500">
                    {totalDirections.toLocaleString()}
                  </p>
                </CardContent>
              </Card>
              <Card className="bg-cyan-500/10 border-cyan-500/20">
                <CardContent className="p-4 text-center">
                  <p className="text-sm text-muted-foreground mb-1">
                    Website Clicks
                  </p>
                  <p className="text-2xl font-bold text-cyan-500">
                    {totalWebsiteClicks.toLocaleString()}
                  </p>
                </CardContent>
              </Card>
              <Card className="bg-green-500/10 border-green-500/20">
                <CardContent className="p-4 text-center">
                  <p className="text-sm text-muted-foreground mb-1">Bookings</p>
                  <p className="text-2xl font-bold text-green-500">
                    {totalBookings.toLocaleString()}
                  </p>
                </CardContent>
              </Card>
            </div>
          </section>

          {/* Impressions Breakdown */}
          <section>
            <h3 className="text-base md:text-lg font-semibold mb-3 md:mb-4">
              Impressions Breakdown
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <Card className="bg-orange-500/10 border-orange-500/20">
                <CardContent className="p-4 text-center">
                  <p className="text-sm text-muted-foreground mb-1">
                    Maps Impressions
                  </p>
                  <p className="text-2xl font-bold text-orange-500">
                    {totalMapsImpressions.toLocaleString()}
                  </p>
                </CardContent>
              </Card>
              <Card className="bg-pink-500/10 border-pink-500/20">
                <CardContent className="p-4 text-center">
                  <p className="text-sm text-muted-foreground mb-1">
                    Search Impressions
                  </p>
                  <p className="text-2xl font-bold text-pink-500">
                    {totalSearchImpressions.toLocaleString()}
                  </p>
                </CardContent>
              </Card>
            </div>
          </section>

          {/* Geographic Details - Single Location Only */}
          {type === "location" && location && (
            <section>
              <h3 className="text-base md:text-lg font-semibold mb-3 md:mb-4">
                Geographic Details
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <Card className="bg-muted/30">
                  <CardContent className="p-4">
                    <p className="text-sm text-muted-foreground mb-1">City</p>
                    <p className="text-lg font-semibold">{location.city}</p>
                  </CardContent>
                </Card>
                <Card className="bg-muted/30">
                  <CardContent className="p-4">
                    <p className="text-sm text-muted-foreground mb-1">State</p>
                    <p className="text-lg font-semibold">{location.state}</p>
                  </CardContent>
                </Card>
                <Card className="bg-muted/30">
                  <CardContent className="p-4">
                    <p className="text-sm text-muted-foreground mb-1">
                      Pincode
                    </p>
                    <p className="text-lg font-semibold">{location.pincode}</p>
                  </CardContent>
                </Card>
                <Card className="bg-muted/30">
                  <CardContent className="p-4">
                    <p className="text-sm text-muted-foreground mb-1">
                      Latitude
                    </p>
                    <p className="text-sm font-mono">
                      {location.latitude.toFixed(6)}
                    </p>
                  </CardContent>
                </Card>
                <Card className="bg-muted/30">
                  <CardContent className="p-4">
                    <p className="text-sm text-muted-foreground mb-1">
                      Longitude
                    </p>
                    <p className="text-sm font-mono">
                      {location.longitude.toFixed(6)}
                    </p>
                  </CardContent>
                </Card>
                <Card className="bg-muted/30">
                  <CardContent className="p-4">
                    <p className="text-sm text-muted-foreground mb-1">
                      Location ID
                    </p>
                    <p className="text-xs font-mono truncate">
                      {location.location_id}
                    </p>
                  </CardContent>
                </Card>
              </div>
            </section>
          )}

          {/* Recent Reviews */}
          {recentReviews.length > 0 && (
            <section>
              <h3 className="text-base md:text-lg font-semibold mb-3 md:mb-4">
                Recent Reviews ({recentReviews.length} of {totalReviews})
              </h3>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {recentReviews.map((review) => (
                  <Card key={review.review_id} className="bg-muted/30">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="font-semibold text-sm">
                            {review.reviewer_name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(review.review_date).toLocaleDateString(
                              "en-US",
                              {
                                year: "numeric",
                                month: "short",
                                day: "numeric",
                              },
                            )}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-yellow-500 font-bold">
                            {"★".repeat(review.rating)}
                            {"☆".repeat(5 - review.rating)}
                          </span>
                          <span className="text-sm font-bold">
                            {review.rating}/5
                          </span>
                        </div>
                      </div>
                      <p className="text-sm text-foreground/90 mb-2 leading-relaxed">
                        {review.review_text}
                      </p>
                      {review.has_reply && review.reply_text && (
                        <div className="mt-3 pl-4 border-l-2 border-blue-500 bg-blue-500/5 p-3 rounded">
                          <p className="text-xs font-semibold text-blue-500 mb-1">
                            Business Reply:
                          </p>
                          <p className="text-xs text-foreground/80">
                            {review.reply_text}
                          </p>
                        </div>
                      )}
                      <div className="flex gap-2 mt-2">
                        <span className="text-xs px-2 py-1 bg-muted rounded">
                          {review.language}
                        </span>
                        {review.has_reply ? (
                          <span className="text-xs px-2 py-1 bg-green-500/20 text-green-500 rounded">
                            ✓ Replied
                          </span>
                        ) : (
                          <span className="text-xs px-2 py-1 bg-red-500/20 text-red-500 rounded">
                            ✗ No Reply
                          </span>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          )}

          {/* Weekly Performance Data */}
          {relevantKpis.length > 0 && (
            <section>
              <h3 className="text-base md:text-lg font-semibold mb-3 md:mb-4">
                Weekly Performance History ({relevantKpis.length} weeks)
              </h3>
              <div className="max-h-80 overflow-y-auto space-y-2">
                {relevantKpis
                  .sort(
                    (a, b) =>
                      new Date(b.week_start).getTime() -
                      new Date(a.week_start).getTime(),
                  )
                  .map((kpi) => {
                    const weekImpressions =
                      kpi.impressions_maps + kpi.impressions_search;
                    const weekEngagement =
                      kpi.phone_calls +
                      kpi.direction_requests +
                      kpi.website_clicks;
                    return (
                      <Card key={kpi.kpi_id} className="bg-muted/30">
                        <CardContent className="p-3">
                          <div className="flex justify-between items-center">
                            <div>
                              <p className="font-semibold text-sm">
                                Week of{" "}
                                {new Date(kpi.week_start).toLocaleDateString(
                                  "en-US",
                                  {
                                    year: "numeric",
                                    month: "short",
                                    day: "numeric",
                                  },
                                )}
                              </p>
                              {type === "city" && (
                                <p className="text-xs text-muted-foreground">
                                  {
                                    allLocations.find(
                                      (l) => l.location_id === kpi.location_id,
                                    )?.store_code
                                  }
                                </p>
                              )}
                            </div>
                            <div className="grid grid-cols-2 gap-4 text-right">
                              <div>
                                <p className="text-xs text-muted-foreground">
                                  Impressions
                                </p>
                                <p className="text-sm font-bold">
                                  {weekImpressions.toLocaleString()}
                                </p>
                              </div>
                              <div>
                                <p className="text-xs text-muted-foreground">
                                  Engagement
                                </p>
                                <p className="text-sm font-bold">
                                  {weekEngagement.toLocaleString()}
                                </p>
                              </div>
                            </div>
                          </div>
                          <div className="grid grid-cols-6 gap-2 mt-3 text-center">
                            <div>
                              <p className="text-xs text-muted-foreground">
                                Maps
                              </p>
                              <p className="text-xs font-semibold">
                                {kpi.impressions_maps}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">
                                Search
                              </p>
                              <p className="text-xs font-semibold">
                                {kpi.impressions_search}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">
                                Calls
                              </p>
                              <p className="text-xs font-semibold text-blue-500">
                                {kpi.phone_calls}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">
                                Directions
                              </p>
                              <p className="text-xs font-semibold text-purple-500">
                                {kpi.direction_requests}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">
                                Website
                              </p>
                              <p className="text-xs font-semibold text-cyan-500">
                                {kpi.website_clicks}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">
                                Bookings
                              </p>
                              <p className="text-xs font-semibold text-green-500">
                                {kpi.bookings}
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
              </div>
            </section>
          )}

          {/* Location List for City view */}
          {type === "city" && cityLocations.length > 0 && (
            <section>
              <h3 className="text-base md:text-lg font-semibold mb-3 md:mb-4">
                Locations in {location?.city}
              </h3>
              <div className="max-h-60 overflow-y-auto space-y-2">
                {cityLocations.map((loc) => (
                  <Card key={loc.location_id} className="bg-muted/30">
                    <CardContent className="p-3">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <p className="font-semibold text-sm">{loc.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {loc.store_code} • {loc.address}
                          </p>
                        </div>
                        <div className="text-right ml-4">
                          <p className="text-sm font-bold text-yellow-500">
                            ★ {loc.average_rating.toFixed(1)}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {loc.total_reviews} reviews
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
