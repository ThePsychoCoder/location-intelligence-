-- Create tables for Location Intelligence Platform

-- Locations table
CREATE TABLE IF NOT EXISTS locations (
  location_id TEXT PRIMARY KEY,
  store_code TEXT NOT NULL,
  name TEXT NOT NULL,
  address TEXT,
  city TEXT,
  state TEXT,
  pincode TEXT,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  primary_category TEXT,
  phone TEXT,
  website TEXT,
  average_rating DECIMAL(3, 2),
  total_reviews INTEGER DEFAULT 0,
  is_verified BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Reviews table
CREATE TABLE IF NOT EXISTS reviews (
  review_id TEXT PRIMARY KEY,
  location_id TEXT REFERENCES locations(location_id) ON DELETE CASCADE,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  review_text TEXT,
  reviewer_name TEXT,
  review_date DATE,
  language TEXT,
  has_reply BOOLEAN DEFAULT false,
  reply_text TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- KPIs table
CREATE TABLE IF NOT EXISTS kpis (
  kpi_id TEXT PRIMARY KEY,
  location_id TEXT REFERENCES locations(location_id) ON DELETE CASCADE,
  week_start DATE NOT NULL,
  impressions_maps INTEGER DEFAULT 0,
  impressions_search INTEGER DEFAULT 0,
  phone_calls INTEGER DEFAULT 0,
  direction_requests INTEGER DEFAULT 0,
  website_clicks INTEGER DEFAULT 0,
  bookings INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_reviews_location_id ON reviews(location_id);
CREATE INDEX IF NOT EXISTS idx_kpis_location_id ON kpis(location_id);
CREATE INDEX IF NOT EXISTS idx_kpis_week_start ON kpis(week_start);
CREATE INDEX IF NOT EXISTS idx_locations_city ON locations(city);
CREATE INDEX IF NOT EXISTS idx_locations_state ON locations(state);

-- Enable Row Level Security (RLS)
ALTER TABLE locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE kpis ENABLE ROW LEVEL SECURITY;

-- Create policies for public read access (since using anon key)
CREATE POLICY "Allow public read access" ON locations FOR SELECT USING (true);
CREATE POLICY "Allow public read access" ON reviews FOR SELECT USING (true);
CREATE POLICY "Allow public read access" ON kpis FOR SELECT USING (true);

-- Create policies for insert (needed for seeding)
CREATE POLICY "Allow public insert" ON locations FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public insert" ON reviews FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public insert" ON kpis FOR INSERT WITH CHECK (true);
