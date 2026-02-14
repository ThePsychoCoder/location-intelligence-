"use client";

export default function PerformancePage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Performance</h1>
        <p className="text-muted-foreground">
          Monitor and analyze performance metrics across all locations
        </p>
      </div>

      {/* Coming Soon */}
      <div className="rounded-xl bg-card border border-border p-12 text-center">
        <p className="text-muted-foreground mb-4">
          Performance analytics coming soon...
        </p>
        <p className="text-sm text-muted-foreground">
          Detailed performance tracking and advanced analytics will be available
          here.
        </p>
      </div>
    </div>
  );
}
