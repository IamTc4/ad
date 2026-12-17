# Apna Dost — Pre-Launch & Deployment Guide

This guide covers deploying **Apna Dost** (`apna-dost-adopt`) based on the current repository configuration ([package.json](package.json), [astro.config.mjs](astro.config.mjs), [wrangler.jsonc](wrangler.jsonc), [supabase/schema.sql](supabase/schema.sql), and [.env.example](.env.example)).

> **Current Codebase Status:** The UI, SSR pages, SEO/GEO feeds, client-side WebP/EXIF compression, 9:16 story poster generator, and database SQL schema are built. However, **all user submissions (`PostAnimalForm`, `AdminQueue`, `SwipeHub` adoption requests, `ShortlistShareView`, `VolunteerHelpForm`) currently save only to browser `localStorage`**. There are no `src/pages/api/*` endpoints wired to Supabase/Neon/ImageKit yet. See Section 1 before opening the site to the public.

---

## 1. Pre-Launch Blockers (Must Fix Before Public Launch)

### A. Technical & Functional Blockers
1. **Wire a Real Backend (`src/pages/api/*` or Supabase Client + RLS):**
   - Right now, `/post` saves submissions to `localStorage`, `/admin` reads `localStorage`, and `/animal/[slug]` only resolves `seedAnimals` from [src/data/animals.ts](src/data/animals.ts). A pet posted by one user will **not** appear to anyone else, and its `/animal/<slug>` URL will return `404` for other users.
   - Use [supabase/schema.sql](supabase/schema.sql) (Postgres + PostGIS + RLS) and implement server-side upload/moderation endpoints plus dynamic SSR lookup in `src/pages/animal/[slug].astro`, `src/pages/adopt/**`, `src/pages/sitemap.xml.ts`, and `src/pages/feeds/*`.
2. **Fix Video Upload Persistence:**
   - [src/components/PostAnimalForm.tsx](src/components/PostAnimalForm.tsx) creates a temporary browser `URL.createObjectURL(file)` preview for uploaded `.mp4`/`.webm`/`.mov` files, but never persists or uploads the video file (only the optional YouTube/Reel URL field is saved on submit).
   - Either upload compressed short clips to object storage (e.g. Cloudflare R2 / ImageKit / Cloudinary) via signed upload URLs, or keep video strictly to unlisted YouTube Shorts / Instagram Reel links in v1.
3. **Protect `/admin` Moderation Route:**
   - [src/pages/admin.astro](src/pages/admin.astro) is currently completely unauthenticated. Before going live with a real database, require authenticated moderator access (e.g. Supabase Auth with `role = 'ngo_admin'` JWT claim as defined in `supabase/schema.sql`, or Cloudflare Access Zero Trust in front of `/admin`).
4. **Replace Sample Data & Placeholder Phone Numbers:**
   - [src/data/animals.ts](src/data/animals.ts) and [src/data/events.ts](src/data/events.ts) contain sample NGOs (`(Sample Partner)`) and placeholder WhatsApp numbers (`919800000001`–`919800000005`). Replace or remove sample listings before launch, and never publish private personal phone numbers of individual rescuers without consent.
5. **Fix `SESSION` KV Binding Warning for `@astrojs/cloudflare`:**
   - Running `npm run check` / `npm run build` outputs:
     `[@astrojs/cloudflare] Enabling sessions with Cloudflare KV with the "SESSION" KV binding.`
   - Either create a Cloudflare KV namespace named `SESSION` and bind it in [wrangler.jsonc](wrangler.jsonc), or disable Astro sessions if you use stateless JWT/Supabase cookies.
6. **Fix External `og:image` URL Concatenation & CORS for Story Posters:**
   - [src/layouts/BaseLayout.astro](src/layouts/BaseLayout.astro) builds `og:image` with `` `${siteOrigin}${ogImage}` ``. Once animal photos are hosted on ImageKit/Cloudinary/R2 (`https://...`), this must check `ogImage.startsWith('http')` so URLs are not doubled.
   - Ensure your media CDN sends `Access-Control-Allow-Origin: *` (or your domain) so `generateStoryPosterDataUrl` in [src/utils/clientTools.ts](src/utils/clientTools.ts) can render remote photos onto `<canvas>` without a CORS taint error.
7. **Fix Broken Hindi `hreflang` Links:**
   - [src/layouts/BaseLayout.astro](src/layouts/BaseLayout.astro) emits `<link rel="alternate" hreflang="hi-IN" href=".../hi<path>">` on every route, while [src/pages/hi/index.astro](src/pages/hi/index.astro) is currently the only `/hi` page. Either add localized `/hi/*` routes or restrict `hreflang="hi-IN"` to pages that actually exist in Hindi.
8. **Align Production Domain Everywhere:**
   - Update `https://apnadost.pages.dev` across [astro.config.mjs](astro.config.mjs), [public/robots.txt](public/robots.txt), [public/llms.txt](public/llms.txt), [public/.well-known/ai-catalog.json](public/.well-known/ai-catalog.json), and fallback origins in pages/feeds to match your final `.workers.dev` or custom domain.

### B. Mandatory Legal & Safety Pre-Launch Items (India)
- Add dedicated legal & safety pages linked in the footer of [src/layouts/BaseLayout.astro](src/layouts/BaseLayout.astro):
  - `/terms` — **Terms of Use & Intermediary Disclaimer** (explicitly stating the platform is a free community discovery board, not a shelter, vet clinic, or guarantor of animal health/temperament).
  - `/privacy` — **Privacy Policy (DPDP Act, 2023 compliant)** detailing minimal data collected, purpose, retention, data deletion/export requests, and contact email.
  - `/grievance` or `/safety` — **Grievance Officer & Content/Takedown Policy** (required for Intermediary Safe Harbour under India's IT Rules, 2021), plus a working **Report Listing** button on `/animal/[slug]` wired to the `reports` table in `supabase/schema.sql`.
- Enforce **manual moderation (`status = 'pending'`)** on the server so no unreviewed photo, video, or street location ever goes public automatically.
- Keep **Community Animals** (`listing_type = 'community'`) strictly separate from adoptable pets to comply with **ABC (Dogs) Rules, 2023** (no arbitrary relocation of sterilised community dogs).
- Update `NGO` Schema.org claims in [src/layouts/BaseLayout.astro](src/layouts/BaseLayout.astro) and copy to match your actual legal entity status (use `Organization` / "Volunteer Community Initiative" unless you are a registered Trust, Society, or Section 8 company).

---

## 2. Step-by-Step Deployment (Cloudflare Workers + Assets)

This repo is configured for **Cloudflare Workers with Static Assets** (`wrangler.jsonc` sets `"main": "./dist/_worker.js/index.js"` and `"assets": { "binding": "ASSETS", "directory": "./dist" }`) using `@astrojs/cloudflare` v12 (`output: 'server'`).

### Step 1: Prerequisites
- **Node.js 20+** and `npm`
- **Cloudflare account** (free tier includes Workers + Static Assets)
- **Supabase** (or Neon Postgres) account for DB & Auth
- **ImageKit** or **Cloudinary** (no credit card required) or **Cloudflare R2** (card required) for media
- **Telegram Bot** (`@BotFather`) for zero-cost moderation alerts

### Step 2: Provision Database & Auth (Supabase)
1. Create a new Supabase project in Mumbai (`ap-south-1`) for low latency in India.
2. Open **SQL Editor** in Supabase and run the full contents of [supabase/schema.sql](supabase/schema.sql).
3. Verify PostGIS is enabled and RLS is active on all 6 tables (`animals`, `adopter_profiles`, `adoption_requests`, `shortlists`, `shortlist_shares`, `reports`).
4. In **Authentication → Providers**, enable **Email (Magic Link)** and optionally **Google OAuth** (avoid paid SMS OTP).
5. Create a moderator user and assign custom JWT role claim `ngo_admin` (or configure an admin allowlist) so RLS policies for `ngo_admin` work.
6. Set up **Database Keep-Alive & Backup** (to prevent Supabase Free's 7-day inactivity pause):
   - In your GitHub repo **Settings → Secrets and variables → Actions**, add:
     - `SUPABASE_URL`
     - `SUPABASE_ANON_KEY`
     - `DATABASE_URL` (Postgres connection string for `pg_dump`)
   - The workflow [.github/workflows/keepalive-and-backup.yml](.github/workflows/keepalive-and-backup.yml) runs every 3 days at `04:00 UTC`.

### Step 3: Provision Cloudflare Turnstile & KV (if using sessions)
1. In Cloudflare Dashboard → **Turnstile**, add your domain (plus `localhost` for testing) to get `PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY`.
2. Authenticate Wrangler locally:
   ```powershell
   npx wrangler login
   ```
3. Create the `SESSION` KV namespace (or disable sessions in `astro.config.mjs` if not needed):
   ```powershell
   npx wrangler kv namespace create SESSION
   ```
   Add the returned `id` to `wrangler.jsonc`:
   ```jsonc
   "kv_namespaces": [
     { "binding": "SESSION", "id": "<YOUR_KV_NAMESPACE_ID>" }
   ]
   ```
4. Update `wrangler.jsonc` observability if you also want Worker traces:
   ```jsonc
   "observability": {
     "enabled": true,
     "traces": { "enabled": true }
   }
   ```
   Then regenerate binding types:
   ```powershell
   npx wrangler types
   ```

### Step 4: Configure Environment Variables & Secrets
Copy `.env.example` to `.dev.vars` (for local `wrangler dev`) or `.env` (for `astro dev`):
- Public vars (`PUBLIC_SUPABASE_URL`, `PUBLIC_SUPABASE_ANON_KEY`, `PUBLIC_IMAGEKIT_URL_ENDPOINT`, `PUBLIC_TURNSTILE_SITE_KEY`) can live in `wrangler.jsonc` `"vars"` or `.env` at build time.
- Private secrets **must** be uploaded via Wrangler secrets (never committed to git):
  ```powershell
  npx wrangler secret put SUPABASE_SERVICE_ROLE_KEY
  npx wrangler secret put IMAGEKIT_PRIVATE_KEY
  npx wrangler secret put TURNSTILE_SECRET_KEY
  npx wrangler secret put TELEGRAM_BOT_TOKEN
  npx wrangler secret put TELEGRAM_CHAT_ID
  npx wrangler secret put BREVO_API_KEY
  ```

### Step 5: Verify Build & Local Preview
On Windows PowerShell (disable Astro telemetry if needed in restricted environments):
```powershell
npm ci
$env:ASTRO_TELEMETRY_DISABLED="1"
npm run check
npm run build
npm run preview
```
Verify locally in the browser:
- `/` (Home + Swipe Deck + Map view)
- `/adopt` and `/adopt/dogs/pune`
- `/animal/bruno-kothrud-pune-8f3a`
- `/post`, `/sos`, `/events`, `/stories`, `/readiness`, `/guides`, `/blog`
- `/sitemap.xml`, `/feeds/adoptable.json`, `/feeds/adoptable.xml`, `/robots.txt`, `/llms.txt`

### Step 6: Deploy to Cloudflare Workers
Deploy the built `./dist` worker and static assets:
```powershell
npx wrangler deploy
```
*(Note: If you choose Cloudflare Pages instead of Workers, connect your GitHub repository with build command `npm run build` and output directory `dist`, or run `npx wrangler pages deploy dist`; remove or adapt the Worker-specific `"main"` field in `wrangler.jsonc` if deploying via Pages.)*

### Step 7: Post-Deploy Checklist
1. Attach your custom domain in Cloudflare Workers & Pages → **Settings → Domains & Routes** (Cloudflare proxies traffic and hides your origin/identity).
2. Enable **Cloudflare Web Analytics** (cookie-free, zero GDPR/DPDP tracking bloat).
3. In Cloudflare Security settings, verify **AI Bots / Bot Fight Mode** does not block `Googlebot`, `Bingbot`, `OAI-SearchBot`, `GPTBot`, `ClaudeBot`, or `PerplexityBot` on public `/adopt`, `/animal`, and `/guides` routes if you want search/AI discovery.
4. Submit `https://<your-domain>/sitemap.xml` in **Google Search Console** and **Bing Webmaster Tools**.
5. Test an end-to-end submission from a mobile phone on 4G: upload photo → confirm EXIF stripped & location fuzzed → approve in `/admin` → open pet page → share WhatsApp/Instagram card → submit adoption confirmation.
