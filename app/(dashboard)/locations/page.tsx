"use client";

import { useState, useEffect } from "react";
import { Location, Review, KPI } from "@/lib/types";
import { supabase } from "@/lib/supabase";
import { LocationCard } from "@/components/dashboard/location-card";
import { LocationDetailModal } from "@/components/dashboard/LocationDetailModal";

interface LocationWithMetrics extends Location {
  totalImpressions?: number;
  totalEngagement?: number;
  replyRate?: number;
}

export default function LocationsPage() {
  const [locations, setLocations] = useState<LocationWithMetrics[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [kpis, setKPIs] = useState<KPI[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(
    null,
  );

  useEffect(() => {
    loadLocationsWithMetrics();
  }, []);

  const loadLocationsWithMetrics = async () => {
    try {
      // Load locations
      const { data: locationsData, error: locError } = await supabase
        .from("locations")
        .select("*");

      if (locError) throw locError;

      // Load reviews
      const { data: reviewsData, error: revError } = await supabase
        .from("reviews")
        .select("*");

      if (revError) throw revError;

      // Load KPIs
      const { data: kpisData, error: kpiError } = await supabase
        .from("kpis")
        .select("*");

      if (kpiError) throw kpiError;

      // Store reviews and KPIs in state
      setReviews((reviewsData as Review[]) || []);
      setKPIs((kpisData as KPI[]) || []);

      // Compute metrics for each location
      const locationsWithMetrics = ((locationsData as Location[]) || []).map(
        (location) => {
          const locationKpis = ((kpisData as KPI[]) || []).filter(
            (kpi) => kpi.location_id === location.location_id,
          );
          const locationReviews = ((reviewsData as Review[]) || []).filter(
            (review) => review.location_id === location.location_id,
          );

          const totalImpressions = locationKpis.reduce(
            (sum, kpi) =>
              sum + (kpi.impressions_maps || 0) + (kpi.impressions_search || 0),
            0,
          );
          const totalEngagement = locationKpis.reduce(
            (sum, kpi) =>
              sum +
              (kpi.phone_calls || 0) +
              (kpi.direction_requests || 0) +
              (kpi.website_clicks || 0),
            0,
          );
          const repliedReviews = locationReviews.filter(
            (r) => r.has_reply,
          ).length;
          const replyRate =
            locationReviews.length > 0
              ? (repliedReviews / locationReviews.length) * 100
              : 0;

          return {
            ...location,
            totalImpressions,
            totalEngagement,
            replyRate,
          };
        },
      );

      setLocations(locationsWithMetrics);
      setError(null);
    } catch (err) {
      console.error("Error loading locations:", err);
      setError("Failed to load locations. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-accent border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-muted-foreground font-medium">
            Loading locations...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 lg:space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-xl lg:text-3xl font-bold text-foreground mb-1 lg:mb-2">
          All Locations
        </h1>
        <p className="text-xs lg:text-base text-muted-foreground">
          Manage and view all {locations.length} locations with performance
          metrics
        </p>
      </div>

      {/* Error State */}
      {error && (
        <div className="rounded-lg bg-red-950/30 border border-red-800 p-2 lg:p-4 text-xs lg:text-sm text-red-400">
          <p>{error}</p>
        </div>
      )}

      {/* Locations Grid */}
      {locations.length === 0 ? (
        <div className="text-center py-6 lg:py-12">
          <p className="text-xs lg:text-base text-muted-foreground">No locations found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 lg:gap-6">
          {locations.map((location) => (
            <LocationCard
              key={location.location_id}
              location={location}
              metrics={{
                totalImpressions: location.totalImpressions,
                totalEngagement: location.totalEngagement,
                replyRate: location.replyRate,
              }}
              onClick={() => setSelectedLocation(location)}
            />
          ))}
        </div>
      )}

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
