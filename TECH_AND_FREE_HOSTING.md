# Technical Architecture & 100% Free Hosting Guide

> **Objective:** Run a fast, crawlable, PostGIS-powered Indian stray animal adoption platform at **₹0/month**—including **No-Credit-Card** stacks for NGOs without a corporate card, plus upgrade paths using free nonprofit grants.
>
> *Note: Vendor free-tier limits change periodically; re-verify limits on vendor pricing pages before public launch.*

---

## 1. Choose Your ₹0 Stack (No-Card vs Card-Verified)

If your NGO **does not have a credit/debit card** to put on cloud accounts, Cloudflare R2 and Oracle Cloud will block signup. Use **Track A (Zero-Card Stack)** on Day 1, and optionally migrate to **Track B** later.

| Layer | Track A: **100% No Credit Card** | Track B: **Card-Verified (Still ₹0/mo)** | Why |
| :--- | :--- | :--- | :--- |
| **Frontend & SSR** | **Cloudflare Pages + Workers** (`*.pages.dev`) | Cloudflare Pages + Custom `.in` / `.org.in` | Unlimited static bandwidth, 100k SSR req/day, NGO/commercial allowed (unlike Vercel Hobby's non-commercial restriction). |
| **Database** | **Neon Postgres (Free)** + PostGIS *(auto-wakes)* **OR** **Supabase Free** *(needs keep-alive)* | Same (or self-hosted Postgres on **Oracle Cloud Always Free** ARM VM) | Neon scales to zero after 5 min & auto-wakes in milliseconds (no 7-day manual pause trap!). |
| **Auth** | **Supabase Auth** (50k MAU) or **Appwrite Auth** (75k MAU) or **Firebase Email/Google** (50k MAU) | Same | Google Sign-In + Email Magic Link = ₹0. **Avoid SMS OTP** (costs ~₹6/SMS in India). |
| **Photos** | **ImageKit Forever Free** (3 GB storage, 20 GB/mo bandwidth) **OR** **Cloudinary Free** (25 credits/mo) **OR** **Appwrite** (2 GB) | **Cloudflare R2** (10 GB storage, **0 egress fees**, 1M writes + 10M reads/mo) | ImageKit/Cloudinary/Appwrite require **no card** and freeze/stop cleanly instead of charging overages. |
| **Videos (15s clips)** | **YouTube Unlisted / Shorts / IG Reel URL paste** *(₹0 storage!)* + ImageKit/Cloudinary for select compressed clips | **Cloudflare R2** (4 GB reserve ≈ 800 compressed 15s clips; auto-delete 90 days post-adoption) | Video eats storage fast; link-embed keeps storage near zero. |
| **Maps & Geocoding** | **MapLibre GL JS + OpenFreeMap** + **LocationIQ** (5k/day) or **Geoapify** (3k/day) | Same + self-hosted **Protomaps PMTiles** on R2 | Zero Google Maps API bill. |
| **Email & Admin Alerts** | **Brevo** (300/day, no card) or **Resend** (3k/mo, no card) + **Telegram Bot API** (unlimited ₹0) | Same | Instant volunteer moderation alerts on Telegram + free transactional emails. |
| **Anti-Spam** | **Cloudflare Turnstile** | Same | Free bot protection without annoying puzzles. |
| **Analytics & Uptime** | **Cloudflare Web Analytics** + **GitHub Actions** cron | Same + UptimeRobot Free | Privacy-friendly, zero cookies, ₹0. |

---

## 2. Deep Dive: More Free Ways & Hidden Gotchas Avoided

### 2.1 Database: Solving Supabase's 7-Day Pause
- **The Trap with Supabase Free:** Supabase gives 500 MB DB (with PostGIS), 50,000 MAU Auth, 5 GB egress, and 1 GB file storage (max 2 active projects). However, **after 7 consecutive days of zero database requests, Supabase pauses the project** and requires manual dashboard restoration.
- **Free Way #1 — Neon Postgres (No Pause Trap):**
  - Free tier: **1 GB storage per project**, 100 projects, 100 CU-hours/month.
  - Suspends compute after 5 minutes idle, **automatically wakes in a few hundred milliseconds** when the next user visits—zero manual intervention. Supports `postgis`!
  - Pair Neon with **Appwrite Auth** (75k MAU free, no card) or **Supabase Auth** or **Auth.js / Better Auth**.
- **Free Way #2 — Cloudflare D1 (Everything Inside One Account):**
  - Free tier: **5 GB total storage** (500 MB per DB, up to 10 DBs), **5 million rows read/day**, **100,000 rows written/day**, never pauses.
  - *Tradeoff:* SQLite has no PostGIS. Do geo filtering with an indexed `(lat, lng)` bounding box (`lat BETWEEN ? AND ? AND lng BETWEEN ? AND ?`) followed by Haversine distance sorting in SQL/Worker JS. Always index query columns because D1 counts *rows scanned*, not rows returned.
- **Free Way #3 — Keep-Alive for Supabase:**
  - If you stick with Supabase (convenient all-in-one Auth + PostGIS + RLS), set up a **GitHub Actions cron** + **Cloudflare Cron Trigger** every 3 days running `SELECT id FROM animals LIMIT 1;` and also run a weekly `pg_dump` backup to a private GitHub repo (since Supabase Free has no automated backups).

### 2.2 Photos & Videos: Zero-Card Media Storage
- **ImageKit Forever Free (No Card):** **3 GB storage + 20 GB/month bandwidth**, unlimited core real-time image transforms. At ~150 KB per client-compressed WebP photo (1600 px max), 3 GB holds **~20,000 photos**. When a cap is hit, uploads/delivery pause until reset—zero surprise bills.
- **Cloudinary Free (No Card):** **25 credits/month** shared across Storage (`1 credit = 1 GB`), Bandwidth (`1 credit = 1 GB`), and Transformations (`1 credit = 1,000 transforms`). **Pro tip:** Resize, crop, strip EXIF, and generate `400px` thumbnails *in the browser* via `<canvas>` / `browser-image-compression` before uploading so you spend **0 transformation credits**.
- **Appwrite Cloud Free (No Card):** **2 GB storage + 5 GB bandwidth + 75,000 MAUs**. Great if you want Auth + Storage in one no-card dashboard.
- **UploadThing Free (No Card):** **2 GB storage**, unlimited uploads/downloads.
- **Zero-Storage Video Strategy:**
  - Hosting MP4s eats gigabytes rapidly. At MVP/v1, support **pasting an Unlisted YouTube Shorts / Instagram Reel link** (free unlimited hosting + global CDN + adaptive bitrate!) rendered lazily as a thumbnail until tapped.
  - *Note on YouTube Data API v3:* Although `videos.insert` has a separate 100-uploads/day bucket, unverified Google Cloud API projects lock API-uploaded videos to **Private** until you pass a YouTube API compliance audit—so either let rescuers paste links or have NGO volunteers upload Shorts manually to the NGO's YouTube channel.

### 2.3 Maps & Reverse Geocoding (₹0 Google Maps Replacement)
- **Interactive Maps — MapLibre GL JS + OpenFreeMap:**
  - `https://tiles.openfreemap.org/styles/positron` (or `bright`, `liberty`, `dark`, `fiord`).
  - **Zero API keys, no registration, no cookies, no hard usage limits.**
- **Self-Hosted Map Backup — Protomaps + PMTiles:**
  - Extract an India-only `.pmtiles` archive via `pmtiles extract` and serve it from static object storage via HTTP range requests—zero reliance on any third-party tile server.
- **Reverse Geocoding (Pin → City, Area, Pincode):**
  - Avoid hammering public Nominatim (strict 1 req/sec global cap, no autocomplete) or Komoot's Photon demo (not for production).
  - Use **LocationIQ Free** (**5,000 req/day**, 2 req/sec, free signup, requires visible `"Search by LocationIQ.com"` link) or **Geoapify Free** (**3,000 credits/day**, 5 req/sec, requires `"Powered by Geoapify"` attribution).
  - Cache geocoding results in your own DB per animal row (`city`, `area`, `pincode`) so you only call the geocoder **once** when an animal is posted!

### 2.4 Auth, Moderation Alerts & Adopter Messaging (₹0)
- **Skip SMS OTP:** Firebase Phone Auth is **no longer free** on the Spark plan (requires Blaze pay-as-you-go at ~\$0.07 / ₹6 per Indian SMS + TRAI DLT considerations).
- **Use Google Sign-In + Email Magic Links** (50k MAU free on Supabase/Firebase, 75k MAU on Appwrite).
- **Telegram Bot Moderation Alerts (₹0 Unlimited):** When a finder submits a post or an adopter submits a request, your Worker sends a message via `api.telegram.org/bot<TOKEN>/sendMessage` to a private NGO volunteer group with the photo, area, and one-tap link to the Admin Queue.
- **WhatsApp Click-to-Chat (`wa.me`) (₹0):** Instead of paid WhatsApp Business APIs, generate `https://wa.me/91<ngo_or_volunteer_number>?text=...` links pre-filled with the animal's name, ID, and page URL.
- **Transactional Emails (No Card):** **Brevo Free** (300 emails/day ≈ 9,000/mo, 100k contacts) or **Resend Free** (3,000 emails/mo, 100/day, 3 verified domains).

### 2.5 Domains & Hosting Alternatives
- **₹0 Starter Subdomains:** `apnadost.pages.dev` or `apnadost.workers.dev` (free HTTPS, fast global edge, upgradeable to custom domain via 301 redirects later).
- **Student Volunteer Perks (GitHub Education Student Developer Pack):** Free 1-year `.me` (Namecheap + SSL), `.live` / `.app` / `.dev` (Name.com), or `.tech` domain (check card verification & disable auto-renew before month 12).
- **Oracle Cloud Always Free (Requires card for identity verification, ₹0 ongoing):** 2 Ampere ARM OCPUs + 12 GB RAM + 200 GB block storage + 10 TB outbound transfer/month in your chosen India Home Region (Mumbai/Hyderabad). Can self-host Coolify/Docker/Postgres/MinIO/Plausible! *(Caveat: keep light steady activity so CPU/network isn't flagged <20% idle for 7 days; watch out for ARM capacity availability).*

### 2.6 Indian NGO Nonprofit Grants (Unlock Paid Infrastructure at ₹0)
If the NGO is registered as a **Trust, Society, or Section 8 Company** (especially with **12A & 80G**):
1. **Register with TechSoup India (BigTech / NASSCOM Foundation):** Unlocks global nonprofit verification.
2. **Google for Nonprofits India:** Free Google Workspace + up to **\$10,000/month in Google Ad Grants** for Google Search ads (huge for *"adopt indie dog in [city]"*).
3. **Microsoft for Nonprofits:** **\$2,000/year Azure cloud credits** + free Microsoft 365 Business Basic (up to 300 users).
4. **AWS Nonprofit Credit Program & AWS Imagine Grant:** Baseline promotional credits (e.g., \$2,000 via TechSoup) + competitive cash/credit grants.
5. **GitHub Social Impact:** Free GitHub Team plan.
6. **Cloudflare Project Galileo:** Free enterprise DDoS & WAF protection for qualifying public-interest/civil-society orgs.

---

## 3. System Architecture

```text
Browser / PWA (Mobile-First, Offline Drafts in IndexedDB)
  ├── Astro SSR Pages (City Hubs, Animal Pages, Guides, Sitemaps)
  │     └── Hosted on Cloudflare Pages / Workers (Edge Cached: s-maxage)
  ├── React Islands (Hinge + Right-Swipe Deck, Match Quiz, Canvas Story Poster, Post Flow)
  ├── MapLibre GL JS ──> OpenFreeMap Tiles (or PMTiles) + LocationIQ/Geoapify (on post)
  ├── Auth & Database ──> Neon/Supabase Postgres + PostGIS (RLS enforced)
  ├── Media Upload ──> Client WebP Compression + EXIF Strip -> Signed Upload -> ImageKit / Cloudinary / R2
  └── Async Alerts ──> Cloudflare Worker -> Telegram Bot (NGO Queue) + Brevo/Resend (Adopter Email)

Background Automation (₹0)
  ├── Cloudflare Cron Triggers -> Keep-alive ping (if Supabase), sitemap refresh, stale rescue expiry
  └── GitHub Actions -> Weekly pg_dump backup, CI lint/typecheck/tests, auto-deploy
```

### Cloudflare Workers Free Constraints to Design Around
- **10 ms CPU time per request** (network `fetch()` waiting does not count toward CPU time): keep SSR templates lean, avoid heavy runtime Markdown/image processing inside Workers, and set `Cache-Control: public, s-maxage=300, stale-while-revalidate=3600` on public city/animal SSR pages so most hits serve straight from Cloudflare's edge cache!
- **100,000 requests/day** pooled across the account: caching SSR HTML + serving images directly from ImageKit/Cloudinary/R2 CDN preserves Worker quota.

---

## 4. Database Schema (Postgres + PostGIS + RLS)

```sql
create extension if not exists postgis;

create type species as enum ('dog', 'cat', 'other');
create type listing_type as enum ('needs_rescue', 'adoption_ready', 'community');
create type animal_status as enum ('pending', 'approved', 'in_foster', 'reserved', 'adopted', 'rejected');

create table animals (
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
  vaccinated bool,
  sterilised bool,
  good_with_kids bool,
  good_with_pets bool,
  house_trained bool,
  foster_trial_ok bool default false,
  bonded_pair_id uuid references animals(id),
  -- Hinge-style prompts: [{"prompt_id": "ideal_sunday", "question": "...", "answer": "..."}]
  prompts jsonb not null default '[]',
  story text,
  language text default 'en',
  geo_exact geography(Point, 4326) not null,   -- NGO staff / approved handover ONLY
  geo_public geography(Point, 4326) not null,  -- Fuzzed ~500 m (random offset at insert)
  city text not null,
  area text not null,
  pincode text,
  state text,
  -- Media: [{"type": "image"|"video_link", "url": "...", "thumb_url": "...", "w": 1200, "h": 1500, "alt": "..."}]
  media jsonb not null default '[]',
  video_external_url text,                     -- Optional YouTube Shorts / IG Reel URL
  adopted_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index animals_geo_public_idx on animals using gist (geo_public);
create index animals_feed_idx on animals (status, listing_type, species, city, created_at desc);

create table adopter_profiles (
  user_id uuid primary key references auth.users on delete cascade,
  full_name text not null,
  city text not null,
  home_type text not null,         -- 'apartment_owned', 'apartment_rented', 'independent_house'
  has_pets bool default false,
  has_kids bool default false,
  experience text,
  consent_at timestamptz not null, -- DPDP Act 2023 explicit consent timestamp
  created_at timestamptz default now()
);

create table adoption_requests (
  id uuid primary key default gen_random_uuid(),
  animal_id uuid references animals(id) on delete cascade not null,
  adopter_id uuid references auth.users not null,
  liked_prompt_ref text,           -- Hinge-style hook: which photo/prompt they liked
  message text,
  pledge_accepted bool not null default false,
  status text not null default 'new' check (status in ('new', 'reviewing', 'home_check', 'approved', 'declined')),
  created_at timestamptz default now()
);

create table shortlists (
  user_id uuid references auth.users on delete cascade,
  animal_id uuid references animals(id) on delete cascade,
  liked_prompt_ref text,
  created_at timestamptz default now(),
  primary key (user_id, animal_id)
);

-- Shareable family-vote shortlist snapshots (optional public read by random token)
create table shortlist_shares (
  token text primary key,
  animal_ids uuid[] not null,
  votes jsonb not null default '{}',
  created_at timestamptz default now()
);

create table reports (
  id uuid primary key default gen_random_uuid(),
  animal_id uuid references animals(id) on delete cascade,
  reporter_id uuid references auth.users,
  reason text not null,
  created_at timestamptz default now()
);

-- Safe Public View (NEVER exposes geo_exact or poster_id)
create view public_animals as
select
  id, slug, species, listing_type, status, name, sex, age_months, size,
  temperament, vaccinated, sterilised, good_with_kids, good_with_pets,
  house_trained, foster_trial_ok, bonded_pair_id, prompts, story, language,
  geo_public, city, area, state, media, video_external_url, adopted_at, created_at
from animals
where status in ('approved', 'in_foster', 'reserved', 'adopted');
```

### Keyset-Paginated Nearby Feed Query (PostGIS)

```sql
select *,
  round(st_distance(geo_public, st_point(:lng, :lat)::geography)) as distance_m
from public_animals
where status in ('approved', 'in_foster')
  and listing_type = 'adoption_ready'
  and species = any(:species_arr)
  and st_dwithin(geo_public, st_point(:lng, :lat)::geography, :radius_m)
  and (created_at, id) < (:cursor_created_at, :cursor_id)
order by created_at desc, id desc
limit 10;
```

### Mandatory Row-Level Security (RLS) Rules
1. Enable `ALTER TABLE ... ENABLE ROW LEVEL SECURITY;` on **every** table (`animals`, `adopter_profiles`, `adoption_requests`, `shortlists`, `shortlist_shares`, `reports`).
2. `animals`: Public reads ONLY via `public_animals` view (or columns excluding `geo_exact` and `poster_id`). Posters can `INSERT` (forced `status = 'pending'`) and `UPDATE` only their own rows while `status = 'pending'`. Staff/Admins (JWT custom claim `role = 'ngo_admin'`) can `SELECT`/`UPDATE` all rows.
3. `adopter_profiles` & `adoption_requests`: `SELECT`/`INSERT`/`UPDATE` restricted to `auth.uid() = adopter_id` (or `user_id`) and `ngo_admin`.
4. **Fuzzy Coordinates Helper (Server/DB side):** Compute `geo_public` at insert time by offsetting `geo_exact` by a random distance between `250 m` and `550 m` at a random bearing `0..360°`, so the exact street/feeder spot is never leaked in API responses or JSON-LD!

---

## 5. Media Compression & Privacy Pipeline (Client-Side)

Before any photo leaves the user's phone:
1. Decode image onto an offscreen `<canvas>` (which **automatically strips all EXIF/GPS camera metadata**!).
2. Resize longest edge to `1600 px`, encode to `image/webp` at quality `0.80` (target `~120–160 KB`).
3. Generate a `400 px` WebP thumbnail (`~20–30 KB`) for fast grid/Data-Saver rendering.
4. Request a short-lived signed upload token/URL from a Cloudflare Worker (verifies Turnstile + auth + 5 posts/day rate limit + MIME/size check) and upload directly to ImageKit/Cloudinary/R2.

---

## 6. Suggested Repo Structure & 6-Week Build Plan

```text
/apps/web          Astro SSR app (SEO city/animal pages, React swipe/post islands, i18n JSON)
/apps/worker       Cloudflare Worker (signed uploads, Turnstile check, Telegram alerts, crons)
/supabase          migrations/, seed.sql, RLS policies (or /db for Neon Drizzle/SQL)
/docs              PRD.md, design.md, TECH_AND_FREE_HOSTING.md, SEO_GEO_AEO_SXO.md
/.github/workflows ci.yml, db-backup.yml, keepalive.yml
```

- **Week 1:** Repo setup, Neon/Supabase schema + RLS, Auth (Google + Magic Link), `design.md` tokens.
- **Week 2:** 60s Post flow with client WebP compression, EXIF strip, ImageKit/Cloudinary upload, LocationIQ/Geoapify pin + duplicate check.
- **Week 3:** Hinge + Right-Swipe deck, Match Quiz, List/Map views, Filters, SSR Animal Detail page.
- **Week 4:** Adopter profile + request sheet, NGO Admin queue, Telegram bot + Brevo/Resend notifications, WhatsApp `wa.me` links.
- **Week 5:** City SEO hubs, JSON-LD, XML sitemaps, `llms.txt`, Hindi `hi.json`, Canvas Story Poster generator, Core Web Vitals pass.
- **Week 6:** Security & RLS penetration check, legal review of DPDP/pledge text, seed 30–50 real animals with 2 local NGOs, soft launch.
