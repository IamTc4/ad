# design.md — Modern Hinge-Style Swipe UI, Design System & Feature Spec

> **Design Direction:** Editorial warmth meets Hinge's personality-first card stack + Tinder's effortless right-swipe discovery. Built for one-thumb mobile usage on slow 4G connections in India, with first-class Devanagari/regional typography and zero dark patterns.

---

## 1. Core Design Principles

1. **Personality & Emotion First (Hinge Philosophy):** People don't adopt statistics; they adopt faces and quirks. Pair large warm photos with human, relatable Indian-context prompts (*"Loves Marie biscuits & evening zoomies"*).
2. **One-Thumb Ergonomics:** All primary actions (Skip, Undo, Save/Shortlist, Ask to Adopt, Filter, Mode Switch) live in the **bottom 40% of the viewport**.
3. **Axis-Locked Hybrid Interaction:** Combine **horizontal right-swipe / left-swipe** for rapid triage with **vertical Hinge-style card scrolling** (or tap-to-expand) for deep inspection—without gesture conflicts.
4. **Honest & Gentle (No Trauma Porn):** Urgent rescue cases live in a dedicated **SOS / Help** tab with a calm warning banner, keeping the main **Adopt** feed warm, hopeful, and joyful.
5. **Low-Data & Budget-Android Ready:** BlurHash/skeleton placeholders, WebP `<picture>` sources, poster-first video (play on tap or Wi-Fi), and a "Data Saver" toggle.
6. **Accessible by Default:** Swipe is **never** the only way to act. Visible dock buttons + keyboard shortcuts (`←`, `→`, `↑`, `Z`) + `prefers-reduced-motion` support + `44×44 px` minimum touch targets.

---

## 2. Design Tokens (CSS Custom Properties)

Self-host fonts (`@fontsource/plus-jakarta-sans` or `@fontsource/inter`, plus `@fontsource/noto-sans-devanagari`) to eliminate Google Fonts network latency and third-party tracking.

```css
:root {
  /* Surfaces */
  --color-bg: #FFF8F1;            /* Warm cream canvas */
  --color-surface: #FFFFFF;       /* Card & sheet surface */
  --color-surface-alt: #F9EFE6;   /* Prompt card & pill tint */
  --color-border: rgba(31, 41, 51, 0.08);

  /* Ink */
  --color-ink: #1F2933;           /* Primary text */
  --color-muted: #5C6672;         /* Secondary metadata (AA contrast) */

  /* Brand & Semantic Actions */
  --color-primary: #E8590C;       /* Marigold-orange CTA (use bold >=18px or large UI) */
  --color-primary-hover: #D9480F;
  --color-primary-ink: #FFFFFF;
  --color-save: #2F9E44;          /* Right-swipe / Shortlist green */
  --color-skip: #6C757D;          /* Left-swipe / Skip neutral */
  --color-adopt: #7C3AED;         /* Super-action / Ask to Adopt accent (or deep teal #0F766E) */
  --color-urgent: #C92A2A;        /* Rescue SOS badge */
  --color-verified: #0CA678;      /* NGO-verified check */

  /* Radii & Elevation */
  --radius-card: 28px;
  --radius-prompt: 20px;
  --radius-pill: 999px;
  --shadow-card: 0 14px 36px rgba(31, 41, 51, 0.12), 0 2px 8px rgba(31, 41, 51, 0.06);
  --shadow-dock: 0 8px 28px rgba(31, 41, 51, 0.14);

  /* Typography */
  --font-display: "Plus Jakarta Sans", "Noto Sans Devanagari", system-ui, sans-serif;
  --font-sans: "Inter", "Noto Sans Devanagari", system-ui, sans-serif;
}

@media (prefers-color-scheme: dark) {
  :root {
    --color-bg: #14110F;
    --color-surface: #1E1A17;
    --color-surface-alt: #28221E;
    --color-border: rgba(245, 239, 232, 0.10);
    --color-ink: #F5EFE8;
    --color-muted: #ADA59E;
    --shadow-card: 0 16px 40px rgba(0, 0, 0, 0.45);
  }
}
```

### Contrast & Typography Scale
- **Card Title (Animal Name):** `28px–32px`, weight `700`, line-height `1.15`.
- **Hinge Prompt Answer:** `20px–22px`, weight `600`, line-height `1.35` (editorial feel).
- **Body / Story:** `16px` minimum, line-height `1.55` (`1.65` for Devanagari script).
- **Accessibility Note:** `--color-primary` (`#E8590C`) on white has ~3.9:1 contrast—use it only for large bold button labels (`>=18px` bold with white text) or large icons/borders; use `#C2410C` or `#1F2933` for small body links so all text clears WCAG AA `4.5:1`.

---

## 3. The Modern Hinge + Right-Swipe Discovery UI

### 3.1 Layout Architecture (Mobile Viewport `100dvh`)

```text
┌─────────────────────────────────────────┐
│  [Apna Dost]   [📍 Pune ▾]  [Feed|List|Map] │  <- Compact Top Bar (52px)
│  [All] [Dogs] [Cats] [Standouts] [Filters⚙] │  <- Horizontal Pill Strip (44px)
├─────────────────────────────────────────┤
│  ┌───────────────────────────────────┐  │
│  │  94% Match · Verified NGO ✓       │  │  <- Floating Top Badges on Photo
│  │                                   │  │
│  │         [ 4:5 Hero Photo ]        │  │
│  │         (Tap L/R for more)        │  │
│  │                                   │  │
│  │  Bruno, ~1.5 yrs                  │  │  <- Bottom Scrim Overlay
│  │  Kothrud, Pune · 2.4 km away      │  │
│  │  [💉 Vaccinated] [✂️ Sterilised]   │  │
│  └───────────────────────────────────┘  │
│  ┌───────────────────────────────────┐  │
│  │  MY IDEAL SUNDAY                  │  │  <- Hinge Prompt Card #1
│  │  "Belly rubs after an evening     │  │     (Scroll inside card for more
│  │   walk and napping by your feet." │  │      photos, Bento health grid,
│  │                          [♥ Like] │  │      video & map!)
│  └───────────────────────────────────┘  │
├─────────────────────────────────────────┤
│    ( ✕ )    ( ↺ )    ( ♥ )    ( ★ )     │  <- Floating Glassmorphic Dock
│    Skip     Undo     Save     Adopt     │     (Thumb Zone)
└─────────────────────────────────────────┘
```

### 3.2 Gesture & Motion Mechanics
- **Horizontal Right / Left Swipe (Quick Decision):**
  - Axis-locked gesture (`@use-gesture/react` or native Pointer Events): once horizontal movement `|dx| > 12px` and `|dx| > |dy| * 1.4`, lock into swipe mode; otherwise allow smooth vertical Hinge-style scrolling inside the card.
  - **Drag Right (`dx > 0`):** Card tilts slightly (`rotate(dx * 0.04 deg)`), green **"SAVE ♥"** stamp fades in (`opacity: min(dx / 90, 1)`). Threshold: `> 30%` of card width OR velocity `> 0.5 px/ms`.
  - **Drag Left (`dx < 0`):** Neutral **"SKIP"** stamp fades in; discards to local seen-history (retrievable via **Undo ↺**).
  - **Tap `♥` on a Specific Hinge Prompt or Photo:** Shortlists the animal **AND** pre-attaches that prompt as a conversation starter in the adoption request (e.g., *"Asking about Bruno — loved your prompt: 'Belly rubs after an evening walk'"*).
- **Performance & GPU Budget:**
  - Keep max **3 cards mounted** in the deck stack (`current`, `next`, `buffer`).
  - Animate **only** `transform` and `opacity` (never `top`/`left`/`box-shadow` during drag).
  - Respect `prefers-reduced-motion`: replace fly-out physics with a crisp `180ms` opacity crossfade.
- **Empty State (End of Stack):**
  - Friendly card: *"You've met all buddies within 15 km!"* with one-tap pills: `[Widen to 30 km]`, `[Reset Skipped]`, `[Turn on Email Alerts]`.

---

## 4. High-Impact Modern Features (Zero-Budget Friendly)

### 4.1 Hinge-Style Personality Prompts (Auto-Enriches SEO Too!)
During posting, rescuers/NGOs pick **2 prompts** (with quick-tap chips so it takes <10 seconds):
- *"My favourite Indian snack/treat is..."* (e.g., Curd rice, Marie biscuit, boiled egg)
- *"Apartment superpower..."* (e.g., Toilet-trained, quiet barker, crate-happy)
- *"You'll fall for me when..."*
- *"Looking for a human who..."*
- **Why this wins:** Boosts adopter empathy AND guarantees every animal page has unique, human-readable text (solving thin-content SEO issues).

### 4.2 30-Second "Match Quiz" & Client-Side Compatibility Badge
- Optional 4-tap onboarding sheet (no login needed, saved in `localStorage`):
  1. Home type: `Flat / Apartment` · `Independent House`
  2. Experience: `First-time pet parent` · `Had pets before`
  3. Household: `Young kids` · `Seniors` · `Other dogs/cats` · `Solo/Couple`
  4. Vibe: `Playful & Active` · `Calm Couch Buddy`
- Computes a deterministic **`94% Flat Match`** or **`Great for First-Timers`** pill right on the swipe card—zero backend AI cost.

### 4.3 Bento Health & Temperament Passport (Inside Card Scroll)
A clean 2×2 + vitals bento block replacing walls of text:
- `💉 Vaccinated` (Yes / First shot / Unknown)
- `✂️ Sterilised (ABC)` (Yes / Scheduled / Too young)
- `🏠 House-Trained / Walk Ready`
- `👶 Kid & Pet Friendly`
- Plus **Foster / Trial Available** badge (*"7-day Foster-to-Adopt trial supported by NGO"*), which dramatically lowers adoption hesitation for first-time Indian families.

### 4.4 "Standouts" Tab (Daily Curated Spotlight)
Inspired directly by Hinge's *Standouts* tab:
- Highlights **5–8 special animals** per city each day: Senior Indies (`7+ yrs`), Tripod/Differently-Abled heroes, **Bonded Pairs** (adopt 2 together), and Long-Stay Shelter Buddies (`90+ days waiting`).

### 4.5 Family-Vote Shareable Shortlist
In India, adoption rarely happens without family/flatmate consensus:
- Adopters tap **"Share Shortlist with Family"** on their Saved grid -> generates a WhatsApp-friendly message or public read-only link (`/shortlist?ids=...`) showing their top 3 shortlisted pets side-by-side so family members can tap **"Vote ♥"**!

### 4.6 One-Tap WhatsApp / Instagram Story Poster (Client-Side Canvas)
Rescuers and adopters want to spread the word on WhatsApp Status & Instagram Stories:
- Every animal page has a **"Create Story Poster"** button that renders a crisp `1080×1920` graphic in-browser via HTML `<canvas>` (animal photo + marigold frame + name/city + `"Adopt me on Apna Dost"` + QR code to the animal's URL) and downloads/shares via the native Web Share API—**₹0 server rendering cost**.

### 4.7 Smart Duplicate & Nearby Feeder Check (At Post Time)
When a finder drops a pin on the map during the 60-second post flow:
- Query PostGIS for approved/pending animals within `300 m` of the pin.
- Show a gentle card: *"2 animals already posted near Bandra West Station — is this one of them?"* Prevents duplicate rescue tickets and connects neighbourhood feeders.

### 4.8 Dedicated "SOS / Urgent Help" Tab (Separate from Adoption Deck)
- Keeps injured or abandoned-in-danger animals out of the cheerful adoption swipe flow while giving them urgent visibility.
- Shows time since spotted (`2h ago`), urgency tag (`Injured`, `Newborn`, `Lost Collar`), and one-tap **Volunteer Claim / Update Status** or **NGO Helpline**.

### 4.9 Post-Adoption "Glow-Up" Archive & Care Calendar
- Once marked `adopted`, the animal's page stays live (`200 OK`) with a celebratory **"Adopted! 🎉"** ribbon, optional adopter "Before & After" update photo, and a link to similar nearby animals.
- Downloadable `.ics` calendar reminder for the adopter's next annual anti-rabies / DHPPiL / FVRCP booster shot.

### 4.10 Data Saver & Slow-4G Mode
- Automatically respects `navigator.connection?.saveData`, plus a manual toggle in the menu.
- In Data Saver mode: loads `400px` WebP thumbnails (`~25 KB`) instead of `1600px` (`~150 KB`) and shows video as a static poster until tapped.

---

## 5. Key Screens & Flows

1. **First-Visit Onboarding (Skippable, 2 Steps):**
   - Step 1: Language (`English` / `हिन्दी`) + City auto-detect or quick city chips (`Mumbai`, `Delhi NCR`, `Bengaluru`, `Pune`, `Hyderabad`, `Chennai`, `Kolkata`, `Jaipur`).
   - Step 2: Optional 4-tap Match Quiz -> straight into the live swipe deck (zero signup wall!).
2. **Swipe / List / Map Feed:**
   - Top segmented toggle (`Swipe` · `List` · `Map`).
   - Bottom-sheet filter drawer with live result count (`Show 24 Buddies`).
3. **Animal Detail Page (SEO SSR Page):**
   - Shareable URL (`/animal/bruno-kothrud-pune-8f3a`) with photo gallery, tap-to-play video, Hinge prompts, Bento Health Passport, fuzzed `~500 m` MapLibre circle, NGO Verification badge, 3-step *"How Adoption Works"*, and sticky bottom **"Ask to Adopt"** + **WhatsApp Share** dock.
4. **60-Second Finder Post Flow:**
   - Step 1: Camera / Gallery (auto-compresses & strips EXIF in background).
   - Step 2: Big visual tiles (`Dog` / `Cat` + `Ready for Adoption` / `Needs Rescue` / `Community Animal`).
   - Step 3: GPS / draggable map pin + reverse-geocoded area confirmation + duplicate check.
   - Step 4: Quick traits & 1–2 Hinge prompts (auto-saves draft locally) -> Turnstile -> Submit.
5. **NGO Admin Queue:**
   - Mobile-friendly approval cards with side-by-side duplicate check, quick edit, status pipeline (`Pending → Approved → In Foster → Reserved → Adopted`), and one-tap WhatsApp deep link (`wa.me`) to message the adopter.

---

## 6. Component Checklist

- `SwipeDeck` & `HingeProfileCard` (axis-locked pointer gestures, 3-card virtualization, prompt-like hooks)
- `ActionDock` (Skip, Undo, Save, Adopt + keyboard & screen-reader labels)
- `BentoHealthPassport` & `MatchBadge`
- `FilterBottomSheet` & `MatchQuizModal`
- `MediaUploader` (client WebP compression, EXIF strip, 400px thumb generator)
- `MapFuzzedPreview` & `MapPinPicker` (MapLibre + OpenFreeMap)
- `StoryPosterGenerator` (client-side `<canvas>` 9:16 WhatsApp/IG poster + QR)
- `AdoptionRequestSheet` (reusable adopter profile + DPDP consent + pledge)
- `AdminQueueCard` (approve/reject/merge/status transitions)
