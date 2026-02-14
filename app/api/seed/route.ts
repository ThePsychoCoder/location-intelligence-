import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import Papa from "papaparse";
import { Location, Review, KPI } from "@/lib/types";
import fs from "fs";
import path from "path";

export async function POST() {
  try {
    // Read CSV files from the public/data directory
    const publicDataPath = path.join(process.cwd(), "public", "data");

    // Load and parse locations
    const locationsCSV = fs.readFileSync(
      path.join(publicDataPath, "locations.csv"),
      "utf-8",
    );
    const locationsParsed = Papa.parse<Location>(locationsCSV, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
    });
    const locations = locationsParsed.data.filter((l) => l.location_id);

    // Load and parse reviews
    const reviewsCSV = fs.readFileSync(
      path.join(publicDataPath, "reviews.csv"),
      "utf-8",
    );
    const reviewsParsed = Papa.parse<Review>(reviewsCSV, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
    });
    const reviews = reviewsParsed.data.filter((r) => r.review_id);

    // Load and parse KPIs
    const kpisCSV = fs.readFileSync(
      path.join(publicDataPath, "kpis.csv"),
      "utf-8",
    );
    const kpisParsed = Papa.parse<KPI>(kpisCSV, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
    });
    const kpis = kpisParsed.data.filter((k) => k.kpi_id);

    // Check if data already exists
    const { data: existingLocations } = await supabase
      .from("locations")
      .select("location_id")
      .limit(1);

    if (existingLocations && existingLocations.length > 0) {
      return NextResponse.json(
        {
          message:
            "Data already seeded. Delete existing data first if you want to re-seed.",
          status: "skipped",
        },
        { status: 200 },
      );
    }

    // Insert locations
    const { error: locationsError } = await supabase
      .from("locations")
      .insert(locations as any);

    if (locationsError) {
      console.error("Error inserting locations:", locationsError);
      throw new Error(`Failed to insert locations: ${locationsError.message}`);
    }

    // Insert reviews
    const { error: reviewsError } = await supabase
      .from("reviews")
      .insert(reviews as any);

    if (reviewsError) {
      console.error("Error inserting reviews:", reviewsError);
      throw new Error(`Failed to insert reviews: ${reviewsError.message}`);
    }

    // Insert KPIs
    const { error: kpisError } = await supabase
      .from("kpis")
      .insert(kpis as any);

    if (kpisError) {
      console.error("Error inserting KPIs:", kpisError);
      throw new Error(`Failed to insert KPIs: ${kpisError.message}`);
    }

    return NextResponse.json({
      message: "Data seeded successfully",
      status: "success",
      data: {
        locations: locations.length,
        reviews: reviews.length,
        kpis: kpis.length,
      },
    });
  } catch (error) {
    console.error("Seed error:", error);
    return NextResponse.json(
      {
        message: "Failed to seed data",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}

// GET endpoint to check seed status
export async function GET() {
  try {
    const { count: locationsCount } = await supabase
      .from("locations")
      .select("*", { count: "exact", head: true });

    const { count: reviewsCount } = await supabase
      .from("reviews")
      .select("*", { count: "exact", head: true });

    const { count: kpisCount } = await supabase
      .from("kpis")
      .select("*", { count: "exact", head: true });

    return NextResponse.json({
      status: "success",
      data: {
        locations: locationsCount || 0,
        reviews: reviewsCount || 0,
        kpis: kpisCount || 0,
        seeded: (locationsCount || 0) > 0,
      },
    });
  } catch (error) {
    console.error("Status check error:", error);
    return NextResponse.json(
      {
        message: "Failed to check seed status",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}
