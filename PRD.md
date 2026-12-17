# Product Requirements Document (PRD): Indian Stray Animal Adoption Platform

> **Working Name:** Apna Dost (replace with NGO brand name)  
> **Budget:** ₹0 infrastructure cost (launch & year 1)  
> **Target Region:** India (mobile-first, bilingual English + Hindi at MVP, extensible to Marathi/regional languages)  
> **Prepared:** December 2026  

---

## 1. Executive Summary & Problem Context

Across Indian cities, street dogs ("Indies" / Indian pariah dogs) and community cats are rescued, fed, and rehomed through fragmented **WhatsApp forwards, Instagram stories, and Facebook groups**. Those posts:
- Get buried within hours.
- Have no structured location, distance, vaccination, sterilisation, or temperament filters.
- Are invisible to Google Search and AI answer engines when someone searches *"adopt a stray dog in Pune"*.

**Solution:** A zero-budget, mobile-first Progressive Web App (PWA) combining:
1. **60-Second Finder/Rescuer Posting:** Capture 1–5 photos + optional short video clip + GPS/map pin + animal condition in 3 quick steps.
2. **Hinge / Tinder-Style Swipe Deck for Adopters:** Emotional, photo-first card stack filtered by distance, species, age, vaccination, sterilisation, and compatibility—backed by crawlable server-rendered pages so every animal and city ranks on Google.
3. **NGO Volunteer Moderation Queue:** Lightweight approval, duplicate merging, status lifecycle tracking, and WhatsApp/email adopter coordination.

---

## 2. Legal, Safety & Ethical Guardrails (India-Specific)

> **Important:** Have the NGO's legal counsel review these policies before public launch. Stray-dog regulations and court directives evolve frequently.

1. **Strict Separation of Listing Types:**
   - **Needs Rescue (Urgent):** Injured, orphaned neonatal, or immediate danger cases routed to NGO/volunteer triage.
   - **Ready for Adoption:** Rescued, fostered, or shelter animals cleared for rehoming.
   - **Community Animal (Not for Relocation):** Sterilised/vaccinated neighbourhood dogs/cats under feeder care. Under India's *Prevention of Cruelty to Animals Act, 1960* and *Animal Birth Control (Dogs) Rules, 2023*, sterilised/vaccinated community dogs generally belong in their original territory. Keeping them separate from adoptable listings prevents illegal relocation or targeted harassment.
2. **Location Fuzzing (Anti-Cruelty & Feeder Safety):**
   - Public listings and maps display an **approximate location fuzzed by ~500 m** (plus neighbourhood/area name).
   - Exact GPS coordinates (`geo_exact`) are visible **only** to verified NGO admins/volunteers and approved adopters during the handover check.
   - Strip EXIF GPS metadata from all uploaded photos on the client and/or edge before saving.
3. **Zero Sale / Anti-Breeder Policy:**
   - Adoption only (optional NGO donation is never tied to "buying" an animal).
   - Automated keyword filter blocks prices (`₹`, `rs`, `price`, `sale`, `stud`, `kci`, `purebred for sale`) and routes flagged posts to manual review.
4. **Digital Personal Data Protection Act, 2023 (DPDP Act) Compliance:**
   - Collect minimal personal data (name, email/auth ID, city, home suitability answers).
   - Never expose poster or adopter phone numbers/emails publicly.
   - Capture explicit timestamped consent (`consent_at`) and provide a clear data-export & account-deletion flow.
5. **Adopter Screening (Anti-Abuse / Anti-Abandonment):**
   - Require a reusable adopter profile (housing type, landlord/society consent awareness, existing pets, experience) + signed digital adoption pledge before submitting an adoption request.
   - NGO volunteers conduct a home check (photo/video call) via WhatsApp before marking an animal `reserved` or `adopted`.

---

## 3. Goals, Non-Goals & Success Metrics

### 3.1 Goals
- **North Star:** 50+ verified adoptions in the first 6 months.
- **Frictionless Posting:** Under 60 seconds from opening the camera to submitting a post.
- **Zero-Rupee Infrastructure:** ₹0/month hosting, database, maps, media, and transactional notifications for Year 1.
- **Organic Discovery:** Indexable city hubs and individual animal pages ranking for local adoption queries and cited by AI assistants.

### 3.2 Non-Goals (v1)
- In-app payment gateway or donation checkout (link to existing NGO UPI/Razorpay page instead).
- Real-time stranger-to-stranger in-app chat (use NGO-mediated WhatsApp deep links and email).
- Paid SMS OTP (costs ~₹6/SMS in India; use Google Sign-In + Email Magic Links instead).
- Veterinary telehealth or commercial pet-services marketplace.

### 3.3 KPIs & Metrics
| Category | Metric | Target |
| :--- | :--- | :--- |
| **Supply & Ops** | Median time from post submission to NGO approval | < 24 hours |
| **Discovery** | Swipe-to-shortlist rate & shortlist-to-request rate | Track weekly funnel |
| **Outcome (North Star)** | Verified adoptions per month & median days-to-adopt | 50 in 6 months |
| **Search & AI** | City pages indexed, organic clicks, AI-referrer visits | Monthly GSC + analytics check |
| **Performance** | Core Web Vitals (LCP < 2.5s, INP < 200ms, CLS < 0.1) | 90%+ good URLs |

---

## 4. Personas

1. **Riya (Finder / Feeder, 24, Mumbai):** Spots an abandoned pup near her metro station. Has a budget Android phone on 4G; wants to snap photos, pin location, and alert an NGO in under a minute without complex forms.
2. **Arjun (Adopter, 31, Pune):** Wants an apartment-friendly Indie dog. Browses on his commute via mobile; loves Hinge-style prompts/cards with clear health & temperament tags rather than messy WhatsApp forwards.
3. **Meena (NGO Volunteer Moderator, 45):** Manages 30+ fosters on WhatsApp. Needs a dead-simple admin queue on her phone to approve/reject posts, spot duplicates, and follow up with adopters.
4. **Dr. Shah (Partner Vet, Optional):** Provides sterilisation/vaccination verification notes and reviews care guides for E-E-A-T credibility.

---

## 5. User Stories & Release Scope

### 5.1 Release Roadmap

| Release | Timeline | Core Deliverables |
| :--- | :--- | :--- |
| **MVP** | Weeks 1–6 | 60s photo post flow, Hinge/Tinder swipe deck + accessible buttons + list view, filters, animal SSR detail pages, reusable adopter profile + request form, NGO admin queue + Telegram/email alerts, city SEO pages, English + Hindi i18n |
| **v1** | Weeks 7–12 | Optional 15s video / YouTube Shorts / Reel embed, MapLibre interactive map view, cross-device shortlist sync, adoption success stories archive, Marathi + 1 regional language, PWA install prompt, saved-search email digest |
| **v2** | Month 4+ | Foster home matching, partner vet badges, lost & found section, NGO CSR/grant scaling |

### 5.2 Functional Requirements (MVP)
1. **Authentication (Zero-Cost):**
   - Google Sign-In + Passwordless Email Magic Link (no paid SMS OTP).
   - Browsing the swipe deck, list, and animal pages requires **no login**. Login is triggered only when submitting a post, saving cross-device shortlists, or sending an adoption request.
2. **Post Animal Flow:**
   - 1–5 photos compressed client-side to WebP (max 1600 px, ~150 KB each) with EXIF stripped.
   - Optional 15s compressed video OR YouTube/Instagram Reel URL (based on chosen storage tier).
   - Species (`dog`, `cat`, `other`), listing type (`needs_rescue`, `adoption_ready`, `community`), estimated age, sex, size, health booleans (`vaccinated`, `sterilised`, `good_with_kids`, `good_with_pets`), short story prompt, and GPS/map pin with auto-reverse-geocoded city/area/pincode.
   - Protected by Cloudflare Turnstile + daily rate limit (max 5 posts/user/day).
3. **Discovery (Swipe + List + Map):**
   - Hinge/Tinder-style swipe deck loading 10 cards per batch, prefetching next 5.
   - Filters: City / radius (5 km – 50 km), species, age group, sex, size, vaccinated, sterilised, good with kids/pets, listing type (`needs_rescue` excluded or badge-highlighted per safety toggle).
   - Visible **Skip (✕)**, **Shortlist (♥)**, **Ask to Adopt (★)**, and **Undo** buttons alongside swipe gestures.
   - Full fallback to a crawlable **Grid / List View** (essential for both accessibility and Googlebot).
4. **Adoption Request Flow:**
   - Reusable adopter profile (name, city, home type: apartment/independent house, rented/owned + landlord permission, existing pets, brief experience).
   - Custom message + mandatory digital Adoption Pledge checkbox.
   - Instant notification to NGO volunteers via Telegram Bot / Email + WhatsApp click-to-chat deep link for fast follow-up.
5. **NGO Admin Queue:**
   - Filterable queue (`pending`, `approved`, `in_foster`, `reserved`, `adopted`, `rejected`).
   - One-tap Approve, Edit details, Flag Duplicate, Change Status, or Mark Adopted (with optional consent-based Success Story).
6. **Internationalisation (i18n):**
   - Clean JSON translation dictionaries (`en.json`, `hi.json`, extensible to `mr.json`, `ta.json`, `bn.json`) so non-technical volunteers can contribute translations via GitHub/Google Sheets.

---

## 6. Non-Functional Requirements

- **Low-End Device & Slow 4G Ready:** Target `< 150 KB` initial JS on SSR listing pages; skeleton loaders; lazy-load swipe deck & map libraries only on interactive views.
- **Core Web Vitals:** LCP < 2.5 s, INP < 200 ms, CLS < 0.1.
- **Accessibility:** WCAG 2.2 AA compliance; 44×44 px minimum touch targets; keyboard shortcuts (`←`, `→`, `↑`, `Z`) and visible action buttons so swipe gestures are never mandatory; `prefers-reduced-motion` support.
- **Privacy & Security:** Row-Level Security (RLS) on every DB table; zero secret keys in browser bundles; CSP headers; EXIF stripping; fuzzed public coordinates.

---

## 7. Risks & Mitigations

| Risk | Mitigation |
| :--- | :--- |
| **Free-tier limits hit or DB pauses** | Choose scale-to-zero DB (Neon) or run a 3-day cron keep-alive (Supabase); client-side image compression; monitor usage at 70% threshold. |
| **No credit card available for R2** | Use ImageKit (3 GB storage / 20 GB bandwidth) or Cloudinary (25 credits/mo) + YouTube/Reel links for video—zero card required. |
| **Abuse, fake posts, or animal harm** | Mandatory admin approval before public listing, Turnstile CAPTCHA, ~500 m location fuzzing, report button, price-word blocklist. |
| **Cold start (empty local feed)** | Pre-seed 30–50 real animals from 2 partner NGOs across 3–5 cities before public launch; widen default radius dynamically when nearby count < 5. |
| **Moderator burnout** | Instant Telegram bot alerts with direct review links; allow city-scoped volunteer moderators; auto-expire unconfirmed `needs_rescue` posts after 14 days with a check-in ping. |
