"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Location } from "@/lib/types";
import { MapPin, Phone, Star, MessageSquare, ExternalLink } from "lucide-react";
import { getRatingColor, getRatingBgColor } from "@/lib/utils";

interface LocationCardProps {
  location: Location;
  metrics?: {
    totalImpressions?: number;
    totalEngagement?: number;
    replyRate?: number;
  };
  onClick?: () => void;
}

export function LocationCard({
  location,
  metrics,
  onClick,
}: LocationCardProps) {
  const ratingColor = getRatingColor(location.average_rating);
  const ratingBg = getRatingBgColor(location.average_rating);

  return (
    <Card
      className={`border border-border bg-card transition-all ${
        onClick
          ? "hover:shadow-lg hover:border-accent/50 cursor-pointer"
          : "hover:shadow-sm"
      }`}
      onClick={onClick}
    >
      <CardHeader className="pb-2 lg:pb-3">
        <div className="flex items-start justify-between gap-1 lg:gap-2 lg:gap-3">
          <div className="space-y-1 lg:space-y-2 flex-1 min-w-0">
            <CardTitle className="text-[10px] lg:text-xs lg:text-sm font-semibold text-foreground leading-tight line-clamp-2">
              {location.name}
            </CardTitle>
            <Badge
              variant="secondary"
              className="text-[10px] lg:text-xs font-medium"
            >
              {location.primary_category}
            </Badge>
          </div>
          <div
            className={`flex items-center gap-1 px-1.5 lg:px-2.5 py-1 lg:py-1.5 rounded-lg border ${ratingBg} shrink-0`}
          >
            <Star
              className={`h-3 lg:h-4 w-3 lg:w-4 fill-current ${ratingColor}`}
            />
            <span
              className={`text-[10px] lg:text-xs lg:text-sm font-semibold ${ratingColor}`}
            >
              {location.average_rating.toFixed(1)}
            </span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-2 lg:space-y-3">
        <div className="flex items-center gap-1 lg:gap-2 text-[10px] lg:text-xs lg:text-sm text-muted-foreground">
          <MapPin className="h-3 lg:h-4 w-3 lg:w-4 shrink-0 text-muted-foreground/60" />
          <span className="line-clamp-1 text-[10px] lg:text-xs">
            {location.address}, {location.city}
          </span>
        </div>

        <div className="flex items-center gap-1 lg:gap-2 text-[10px] lg:text-xs lg:text-sm text-muted-foreground">
          <Phone className="h-3 lg:h-4 w-3 lg:w-4 shrink-0 text-muted-foreground/60" />
          <span className="text-[10px] lg:text-xs">{location.phone}</span>
        </div>

        <div className="flex items-center gap-1 lg:gap-2 text-[10px] lg:text-xs lg:text-sm text-muted-foreground">
          <MessageSquare className="h-3 lg:h-4 w-3 lg:w-4 shrink-0 text-muted-foreground/60" />
          <span className="text-[10px] lg:text-xs">
            {location.total_reviews} reviews
          </span>
        </div>

        {metrics && (
          <div className="pt-2 lg:pt-3 border-t border-border grid grid-cols-2 gap-1 lg:gap-1 lg:gap-1.5 lg:p-2.5 text-[10px] lg:text-xs">
            {metrics.totalImpressions !== undefined && (
              <div className="bg-muted rounded-lg p-1.5 lg:p-2.5 border border-border">
                <p className="text-muted-foreground font-semibold text-[10px] lg:text-xs uppercase tracking-wide mb-1">
                  Impressions
                </p>
                <p className="font-semibold text-foreground">
                  {metrics.totalImpressions.toLocaleString()}
                </p>
              </div>
            )}
            {metrics.totalEngagement !== undefined && (
              <div className="bg-muted rounded-lg p-1.5 lg:p-2.5 border border-border">
                <p className="text-muted-foreground font-semibold text-[10px] lg:text-xs uppercase tracking-wide mb-1">
                  Engagement
                </p>
                <p className="font-semibold text-foreground">
                  {metrics.totalEngagement.toLocaleString()}
                </p>
              </div>
            )}
            {metrics.replyRate !== undefined && (
              <div className="col-span-2 bg-muted rounded-lg p-1.5 lg:p-2.5 border border-border">
                <p className="text-muted-foreground font-semibold text-[10px] lg:text-xs uppercase tracking-wide mb-1">
                  Reply Rate
                </p>
                <p className="font-semibold text-foreground">
                  {metrics.replyRate.toFixed(0)}%
                </p>
              </div>
            )}
          </div>
        )}

        {location.is_verified && (
          <Badge
            variant="success"
            className="w-full justify-center py-1 lg:py-1.5 text-[10px] lg:text-xs font-semibold mt-2"
          >
            ✓ Verified Location
          </Badge>
        )}
      </CardContent>
    </Card>
  );
}
