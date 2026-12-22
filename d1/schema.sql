CREATE TABLE IF NOT EXISTS animals (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  species TEXT NOT NULL CHECK (species IN ('dog', 'cat')),
  listing_type TEXT NOT NULL CHECK (listing_type IN ('adoption_ready', 'needs_rescue', 'community')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'in_foster', 'reserved', 'adopted', 'flagged', 'rejected')),
  sex TEXT NOT NULL CHECK (sex IN ('male', 'female')),
  age_months INTEGER NOT NULL CHECK (age_months >= 0 AND age_months <= 300),
  size TEXT NOT NULL CHECK (size IN ('small', 'medium', 'large')),
  coat TEXT NOT NULL,
  city TEXT NOT NULL,
  city_slug TEXT NOT NULL,
  city_hi TEXT NOT NULL,
  area TEXT NOT NULL,
  area_slug TEXT NOT NULL,
  state TEXT NOT NULL,
  lat_public REAL NOT NULL,
  lng_public REAL NOT NULL,
  vaccinated INTEGER NOT NULL DEFAULT 0,
  sterilised INTEGER NOT NULL DEFAULT 0,
  house_trained INTEGER NOT NULL DEFAULT 0,
  good_with_kids INTEGER NOT NULL DEFAULT 1,
  good_with_pets INTEGER NOT NULL DEFAULT 1,
  foster_trial_ok INTEGER NOT NULL DEFAULT 0,
  road_born INTEGER NOT NULL DEFAULT 0,
  ngo_name TEXT NOT NULL DEFAULT 'Community Finder Post',
  whatsapp_phone TEXT NOT NULL DEFAULT '',
  image TEXT NOT NULL,
  image_alt TEXT NOT NULL,
  gallery_json TEXT NOT NULL DEFAULT '[]',
  video_url TEXT,
  story TEXT NOT NULL,
  story_hi TEXT NOT NULL,
  prompts_json TEXT NOT NULL DEFAULT '[]',
  adopted_note TEXT,
  report_count INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_animals_public_feed
  ON animals (status, listing_type, city_slug, species, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_animals_slug
  ON animals (slug);

CREATE TABLE IF NOT EXISTS media_blobs (
  id TEXT PRIMARY KEY,
  content_type TEXT NOT NULL,
  data_base64 TEXT NOT NULL,
  size_bytes INTEGER NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS adoption_confirmations (
  id TEXT PRIMARY KEY,
  animal_id TEXT NOT NULL,
  animal_slug TEXT NOT NULL,
  animal_name TEXT NOT NULL,
  species TEXT NOT NULL,
  area TEXT NOT NULL,
  city TEXT NOT NULL,
  image TEXT NOT NULL,
  image_alt TEXT NOT NULL,
  adopter_name TEXT NOT NULL,
  adopter_city TEXT NOT NULL,
  signature_text TEXT NOT NULL,
  checklist_json TEXT NOT NULL,
  experience_note TEXT NOT NULL,
  signed_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_confirmations_animal
  ON adoption_confirmations (animal_id, signed_at DESC);

CREATE TABLE IF NOT EXISTS adoption_requests (
  id TEXT PRIMARY KEY,
  animal_id TEXT NOT NULL,
  animal_name TEXT NOT NULL,
  adopter_name TEXT NOT NULL,
  adopter_email TEXT NOT NULL,
  adopter_city TEXT NOT NULL,
  home_type TEXT NOT NULL,
  prompt_hook TEXT,
  note TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_requests_created
  ON adoption_requests (created_at DESC);

CREATE TABLE IF NOT EXISTS reports (
  id TEXT PRIMARY KEY,
  animal_id TEXT NOT NULL,
  reason TEXT NOT NULL,
  details TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_reports_animal
  ON reports (animal_id, created_at DESC);

CREATE TABLE IF NOT EXISTS volunteer_pledges (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  city TEXT NOT NULL,
  role TEXT NOT NULL,
  created_at TEXT NOT NULL
);
