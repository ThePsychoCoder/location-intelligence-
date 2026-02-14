export interface Location {
  location_id: string;
  store_code: string;
  name: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  latitude: number;
  longitude: number;
  primary_category: string;
  phone: string;
  website: string;
  average_rating: number;
  total_reviews: number;
  is_verified: boolean;
}

export interface Review {
  review_id: string;
  location_id: string;
  rating: number;
  review_text: string;
  reviewer_name: string;
  review_date: string;
  language: string;
  has_reply: boolean;
  reply_text: string | null;
}

export interface KPI {
  kpi_id: string;
  location_id: string;
  week_start: string;
  impressions_maps: number;
  impressions_search: number;
  phone_calls: number;
  direction_requests: number;
  website_clicks: number;
  bookings: number;
}

export interface LocationWithMetrics extends Location {
  kpis?: KPI[];
  reviews?: Review[];
  totalImpressions?: number;
  totalEngagement?: number;
  avgRating?: number;
  replyRate?: number;
  trendScore?: number;
}

export interface InsightData {
  type: "alert" | "success" | "warning" | "info";
  title: string;
  description: string;
  location?: Location;
  metric?: string;
  value?: number | string;
}

export type Database = {
  public: {
    Tables: {
      locations: {
        Row: Location;
        Insert: Omit<Location, "location_id">;
        Update: Partial<Location>;
      };
      reviews: {
        Row: Review;
        Insert: Omit<Review, "review_id">;
        Update: Partial<Review>;
      };
      kpis: {
        Row: KPI;
        Insert: Omit<KPI, "kpi_id">;
        Update: Partial<KPI>;
      };
    };
  };
};
