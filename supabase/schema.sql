-- Apna Dost — Zero-Budget Indian Stray Adoption Database Schema (Postgres + PostGIS)
-- Compatible with Neon Postgres (Free, auto-wakes) and Supabase Free (with 3-day keep-alive cron).

create extension if not exists postgis;

create type species as enum ('dog', 'cat', 'other');
create type listing_type as enum ('needs_rescue', 'adoption_ready', 'community');
create type animal_status as enum ('pending', 'approved', 'in_foster', 'reserved', 'adopted', 'rejected');

create table if not exists animals (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  poster_id uuid references auth.users not null,
  species species not null,
  listing_type listing_type not null,
  status animal_status not null default 'pending',
  name text,
  sex text check (sex in ('male', 'female', 'unknown')),
  age_months int check (age_months >= 0 and age_months <= 300),
  size text check (size in ('small', 'medium', 'large')),
  temperament text[] default '{}',
  vaccinated bool default false,
  sterilised bool default false,
  good_with_kids bool default true,
  good_with_pets bool default true,
  house_trained bool default false,
  foster_trial_ok bool default false,
  bonded_pair_id uuid references animals(id),
  prompts jsonb not null default '[]',
  story text,
  language text default 'en',
  geo_exact geography(Point, 4326) not null,   -- NGO staff only
  geo_public geography(Point, 4326) not null,  -- Fuzzed ~500 m
  city text not null,
  area text not null,
  pincode text,
  state text,
  media jsonb not null default '[]',
  video_external_url text,
  adopted_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists animals_geo_public_idx on animals using gist (geo_public);
create index if not exists animals_feed_idx on animals (status, listing_type, species, city, created_at desc);

create table if not exists adopter_profiles (
  user_id uuid primary key references auth.users on delete cascade,
  full_name text not null,
  city text not null,
  home_type text not null,
  has_pets bool default false,
  has_kids bool default false,
  experience text,
  consent_at timestamptz not null,
  created_at timestamptz default now()
);

create table if not exists adoption_requests (
  id uuid primary key default gen_random_uuid(),
  animal_id uuid references animals(id) on delete cascade not null,
  adopter_id uuid references auth.users not null,
  liked_prompt_ref text,
  message text,
  pledge_accepted bool not null default false,
  status text not null default 'new' check (status in ('new', 'reviewing', 'home_check', 'approved', 'declined')),
  created_at timestamptz default now()
);

create table if not exists shortlists (
  user_id uuid references auth.users on delete cascade,
  animal_id uuid references animals(id) on delete cascade,
  liked_prompt_ref text,
  created_at timestamptz default now(),
  primary key (user_id, animal_id)
);

create table if not exists shortlist_shares (
  token text primary key,
  animal_ids uuid[] not null,
  votes jsonb not null default '{}',
  created_at timestamptz default now()
);

create table if not exists reports (
  id uuid primary key default gen_random_uuid(),
  animal_id uuid references animals(id) on delete cascade,
  reporter_id uuid references auth.users,
  reason text not null,
  created_at timestamptz default now()
);

create or replace view public_animals as
select
  id, slug, species, listing_type, status, name, sex, age_months, size,
  temperament, vaccinated, sterilised, good_with_kids, good_with_pets,
  house_trained, foster_trial_ok, bonded_pair_id, prompts, story, language,
  geo_public, city, area, state, media, video_external_url, adopted_at, created_at
from animals
where status in ('approved', 'in_foster', 'reserved', 'adopted');

alter table animals enable row level security;
alter table adopter_profiles enable row level security;
alter table adoption_requests enable row level security;
alter table shortlists enable row level security;
alter table shortlist_shares enable row level security;
alter table reports enable row level security;

create policy "Posters insert pending animals" on animals
  for insert with check (auth.uid() = poster_id and status = 'pending');

create policy "Posters edit own pending animals" on animals
  for update using (auth.uid() = poster_id and status = 'pending');

create policy "Admins manage all animals" on animals
  for all using ((auth.jwt() ->> 'role') = 'ngo_admin');

create policy "Adopters manage own profile" on adopter_profiles
  for all using (auth.uid() = user_id);

create policy "Requests visible to requester and admins" on adoption_requests
  for select using (auth.uid() = adopter_id or (auth.jwt() ->> 'role') = 'ngo_admin');

create policy "Adopters create requests" on adoption_requests
  for insert with check (auth.uid() = adopter_id and pledge_accepted = true);

create policy "Users manage own shortlists" on shortlists
  for all using (auth.uid() = user_id);
