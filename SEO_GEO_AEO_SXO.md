# SEO, GEO, AEO & SXO Playbook: Indian Stray Animal Adoption

> **Core Challenge:** A Tinder/Hinge swipe deck renders dynamically in JavaScript and has no crawlable URLs.  
> **Core Solution:** Make the **Swipe Deck an interactive layer over real, server-rendered (SSR) Astro HTML pages**. Every animal, neighbourhood (5+ animals), city (3+ animals), and care guide gets its own fast, semantic, canonical URL.

---

## 1. Definitions & How They Work Together

- **SEO (Search Engine Optimization):** Rank #1 in Google & Bing for *"adopt indie dog in Pune"*, *"stray kitten adoption Mumbai"*.
- **GEO (Generative Engine Optimization):** Get cited and recommended when users ask ChatGPT, Gemini, Perplexity, or Claude *"where can I adopt a rescued street dog in Bengaluru?"*
- **AEO (Answer Engine Optimization):** Win featured snippets, "People Also Ask" boxes, and Google Voice answers for Indian pet-care & housing-society law questions.
- **SXO (Search Experience Optimization):** Satisfy user intent immediately after the click—so visitors stay, swipe, shortlist, and submit an adoption request instead of bouncing back to Google.

---

## 2. Information Architecture & Clean URL Structure

```text
/                                   Home (Hero + Quick City Picker + Live Swipe Deck Preview)
/adopt/                             National Adoption Hub
/adopt/dogs/                        All Adoptable Dogs (India)
/adopt/cats/                        All Adoptable Cats (India)
/adopt/dogs/mumbai/                 City Landing Page (Primary Local SEO Engine)
/adopt/dogs/mumbai/andheri-west/    Neighbourhood Page (auto-unlocked when >= 5 active listings)
/animal/bruno-andheri-west-8f3a     Individual Animal Detail Page (Permanent URL)
/stories/                           Adopted "Glow-Up" Success Stories Archive
/guides/                            E-E-A-T Guides Hub (AEO + GEO Authority)
/hi/...                             Hindi Mirror (bidirectional hreflang="en-IN" / "hi-IN")
```

### Crawl & Indexation Rules
1. **No Index Bloat on Filter Combinations:** Multi-filter URLs (`?age=puppy&sex=female&vaccinated=true`) get `<meta name="robots" content="noindex, follow">` and a `<link rel="canonical">` pointing to the clean city/species base page.
2. **Never 404 Adopted Animals:** Keep `/animal/...` pages live (`200 OK`) forever after adoption! Display a celebratory **"Adopted! 🎉"** badge, hide the request form, show the adopter's optional glow-up story, and link to **"4 Similar Buddies Nearby"**. Only return `410 Gone` for spam/rejected posts.
3. **Split XML Sitemaps:** `/sitemap-cities.xml`, `/sitemap-animals.xml`, `/sitemap-guides.xml`, `/sitemap-stories.xml` referenced in `/sitemap-index.xml` and `robots.txt`. Ping **IndexNow** (free, instant) when new animals are approved so Bing & Copilot index them immediately.

---

## 3. On-Page SEO Formula

- **Title Tag (`<= 60 chars`):** `Adopt Bruno, 6m Indie Dog in Andheri West, Mumbai | Apna Dost`
- **Meta Description (`140–155 chars`):** `Meet Bruno, a vaccinated 6-month male Indie dog in Andheri West, Mumbai. Swipe, view his health card & send an NGO-verified adoption request.`
- **One `<h1>` per page**, clean `<h2>`/`<h3>` hierarchy.
- **Auto-Generated Descriptive Alt Text:** Constructed from structured fields (`"Brown male Indian pariah dog, ~6 months old, vaccinated, in Andheri West Mumbai"`).
- **Preload LCP Image:** `<link rel="preload" as="image" ...>` on the animal detail hero photo; explicit `width` & `height` attributes on every `<img>` to keep `CLS < 0.1`.
- **Internal Linking Mesh:** Animal Page ↔ Neighbourhood Page ↔ City Hub ↔ Species Hub ↔ Home + Related Guides (*"Living in an apartment with an Indie"*).
- **WhatsApp-First Open Graph Cards:** In India, 70%+ of sharing happens via WhatsApp. Generate crisp `1200×630` OG previews (or serve pre-cropped animal photo + rich `og:title` / `og:description`) so every pasted link looks trustworthy in family WhatsApp groups.

---

## 4. Structured Data (JSON-LD)

Validate every template in Google's **Rich Results Test** and **Schema Markup Validator**.

| Page Type | Schema Types | Purpose |
| :--- | :--- | :--- |
| **All Pages** | `Organization` / `NGO` (`sameAs`, logo, city, contact) | Brand entity clarity for Knowledge Graph & LLMs |
| **Home** | `WebSite` + `SearchAction` | Sitelinks search box readiness |
| **Inner Pages** | `BreadcrumbList` | Clean URL hierarchy in SERPs |
| **City Hubs** | `ItemList` + `FAQPage` | Lists active animals + city-specific Q&A |
| **Animal Detail** | `WebPage` + `Place` (`GeoCoordinates` fuzzed!) + `Offer` (`price: "0"`, `priceCurrency: "INR"`) + optional `VideoObject` | Explicit free-adoption machine readability *(note: Google has no official pet-adoption rich result, so this powers search understanding & AI extraction)* |
| **Guides & Stories** | `Article` + `Person` (author/vet reviewer) + `FAQPage` | E-E-A-T authority signals |

---

## 5. GEO (Generative Engine Optimization) — Getting Cited by AI Assistants

AI engines (ChatGPT, Perplexity, Gemini, Claude) cite platforms that are **crawlable, structured, corroborated, and fresh**:

1. **Welcome AI Crawlers in `robots.txt`:** Explicitly allow `GPTBot`, `ClaudeBot`, `PerplexityBot`, and `Google-Extended` (verify Cloudflare's "Block AI Bots" / Bot Fight Mode isn't blocking them on public `/adopt/`, `/animal/`, and `/guides/` routes!).
2. **Zero JS-Required Content:** Serve full animal story, Hinge prompts, health tags, city info, and FAQs in the initial Astro SSR HTML.
3. **`/llms.txt` & Open JSON/RSS Data Feed:**
   - Place a concise `/llms.txt` at the domain root summarizing the NGO, verified cities, and key URLs (`/adopt/dogs/mumbai/`, `/guides/`).
   - Expose a clean public `/feeds/adoptable.json` & `/feeds/adoptable.xml` (using fuzzed `geo_public` only—never PII).
4. **Quotable Local Statistics & Entities:** Publish a live `/impact/` or city header stats line (*"142 Indies rescued and 68 adopted across Pune & Mumbai in 2026"*) with dated timestamps (`Updated 16 Dec 2026`).
5. **Off-Site Corroboration (Crucial for LLMs):**
   - Partner listings on local NGO websites, college animal-welfare clubs, city subreddits (`r/mumbai`, `r/pune`, `r/bangalore`), local civic blogs, and a **Wikidata** entry if eligible.
6. **Monthly AI Visibility Audit:** Query ChatGPT, Gemini, and Perplexity monthly with *"Where can I adopt a stray Indie dog in [City]?"* and track UTM-less referrers (`chatgpt.com`, `perplexity.ai`, `gemini.google.com`, `claude.ai`) in Cloudflare/Plausible analytics.

---

## 6. AEO & Content Plan (Indian Vernacular + English)

Format every guide for direct answer extraction:
- Put a **40–60 word crisp direct answer** immediately below each `<h2>` question heading, followed by bulleted steps, comparison tables, and a **"Medically/Legally reviewed by [Name, Credential] on [Date]"** badge.

### Priority AEO Guides (First 8 Articles)
1. *"How to adopt a stray Indie dog in India: step-by-step checklist"*
2. *"Indian Pariah Dog (Indie) temperament, grooming, diet & apartment suitability"*
3. *"Cost of adopting an Indie vs buying a breed dog in India (5-year breakdown)"*
4. *"Vaccination & ABC sterilisation schedule for street dogs and cats in [City]"*
5. *"Found an abandoned puppy or kitten? First 24-hour emergency checklist"*
6. *"Housing society rules for adopting & feeding stray dogs in India (AWBI & PCA Act)"* *(lawyer-reviewed)*
7. *"How to introduce a rescued cat or dog to a flat with kids or existing pets"*
8. *City Adoption Guides:* `"Adopt a Dog in Mumbai"`, `"Adopt a Dog in Pune"`, `"Adopt a Dog in Bengaluru"`, `"Adopt a Cat in Delhi NCR"`

### Bilingual Vernacular Reach
- Include local city names in both English and Devanagari on Hindi routes (`/hi/adopt/dogs/mumbai/` → `"मुंबई में स्ट्रीट डॉग गोद लें"`), linked via bidirectional `hreflang` tags (`en-IN`, `hi-IN`, `x-default`).

---

## 7. Local GEO & Free Paid-Traffic Boost

- **Google Business Profile & Bing Places:** If the NGO operates a physical shelter or verifiable office, register it on Google Business Profile, Bing Places, and OpenStreetMap with consistent **NAP (Name, Address, Phone)** and `areaServed` schema.
- **₹0 Search Ads via Google for Nonprofits:** Once verified via TechSoup India, claim the **\$10,000/month Google Ad Grants** budget to bid on high-intent local searches (*"dog adoption near me"*, *"adopt kitten in Pune"*, *"indian pariah puppy adoption"*).

---

## 8. SXO (Post-Click Conversion Optimization)

1. **Zero Above-the-Fold Fluff:** On `/adopt/dogs/pune/`, show the city count + **Swipe / List toggle + first animal cards immediately** above the fold—put city SEO text & FAQs *below* the interactive feed.
2. **Three Entry Modes:** Remember whether the visitor prefers **Swipe (Hinge Deck)**, **List Grid**, or **Map View** (`localStorage`).
3. **Trust Signals Front & Center:** NGO Verification checkmark, Bento Health Passport (`Vaccinated`, `Sterilised`, `Foster Trial`), transparent 3-step adoption timeline, and real volunteer names.
4. **Zero-Friction Conversion:** Keep the adoption request form to 4 fast inputs (reusable once saved) + **WhatsApp Click-to-Chat** fallback + **Canvas Story Poster** share for family voting.
5. **Edge Speed:** Serve public SSR city & animal pages with `Cache-Control: public, s-maxage=300, stale-while-revalidate=3600` on Cloudflare so TTFB stays under ~100 ms across India.
