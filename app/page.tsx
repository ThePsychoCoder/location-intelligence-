"use client";

import { useRouter } from "next/navigation";
import { TrendingUp, MapPin, BarChart3, Eye } from "lucide-react";

export default function Home() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
      <div className="text-center px-3 lg:px-6">
        <div className="mb-3 lg:mb-8 flex justify-center gap-1 lg:gap-4 flex-wrap">
          <div
            className="p-2 lg:p-4 bg-card rounded-xl lg:rounded-2xl border border-border"
            style={{ animationDelay: "0s" }}
          >
            <TrendingUp className="h-5 lg:h-12 w-5 lg:w-12 text-accent" />
          </div>
          <div
            className="p-2 lg:p-4 bg-card rounded-xl lg:rounded-2xl border border-border"
            style={{ animationDelay: "0.1s" }}
          >
            <BarChart3 className="h-5 lg:h-12 w-5 lg:w-12 text-accent" />
          </div>
          <div
            className="p-2 lg:p-4 bg-card rounded-xl lg:rounded-2xl border border-border"
            style={{ animationDelay: "0.2s" }}
          >
            <MapPin className="h-5 lg:h-12 w-5 lg:w-12 text-accent" />
          </div>
          <div
            className="p-2 lg:p-4 bg-card rounded-xl lg:rounded-2xl border border-border"
            style={{ animationDelay: "0.3s" }}
          >
            <Eye className="h-5 lg:h-12 w-5 lg:w-12 text-accent" />
          </div>
        </div>

        <h1 className="text-2xl lg:text-6xl font-bold text-foreground mb-2 lg:mb-4">
          Location Intelligence Platform
        </h1>
        <p className="text-xs lg:text-2xl text-muted-foreground mb-4 lg:mb-12">
          Transforming data into actionable business insights
        </p>

        <button
          onClick={() => router.push("/dashboard")}
          className="px-4 lg:px-8 py-2 lg:py-3 bg-accent text-accent-foreground rounded-lg font-semibold text-xs lg:text-lg hover:bg-accent/90 transition-colors"
        >
          View Dashboard Now
        </button>

        <div className="mt-4 lg:mt-16 grid grid-cols-3 gap-3 lg:gap-20 max-w-4xl mx-auto text-center">
          <div className="text-foreground">
            <p className="text-2xl lg:text-4xl font-bold mb-1 lg:mb-2">50</p>
            <p className="text-[10px] lg:text-sm text-muted-foreground">Locations</p>
          </div>
          <div className="text-foreground">
            <p className="text-2xl lg:text-4xl font-bold mb-1 lg:mb-2">200</p>
            <p className="text-[10px] lg:text-sm text-muted-foreground">Reviews</p>
          </div>
          <div className="text-foreground">
            <p className="text-2xl lg:text-4xl font-bold mb-1 lg:mb-2">500+</p>
            <p className="text-[10px] lg:text-sm text-muted-foreground">KPI Records</p>
          </div>
        </div>
      </div>
    </div>
  );
}
