# Apna Dost — Complete Cloudflare Workers + D1 Upload & Launch Guide

This project is built as an **Astro SSR application on Cloudflare Workers + Static Assets + Cloudflare D1 (SQLite)**—all inside **one free Cloudflare account** (no credit card required for Workers, Assets, D1, KV, or Turnstile, and no 7-day database pause trap).

> **Note for Client Accounts:** Because you are deploying to your **client's Cloudflare account**, run these steps while logged into **the client's** Cloudflare account (or via GitHub connected to the client's Cloudflare Dashboard).

---

## 1. Turn Off Broken GitHub Pages Jekyll Builds (Important)
If GitHub Pages is enabled on `IamTc4/ad` or `IamTc4/adoptus`, GitHub tries to run **Jekyll** and fails:
1. Open the GitHub repository → **Settings** → **Pages**.
2. Under **Build and deployment → Source**, select **None**.

---

## 2. What Backend Features Are Built In
- **Database (`DB` binding, Cloudflare D1):** [d1/schema.sql](d1/schema.sql) stores `animals`, `media_blobs` (client-compressed WebP photos served at `/api/media/[id]`), `adoption_confirmations` (signed ₹0 checklist + experience stories), `adoption_requests`, `reports`, and `volunteer_pledges`.
- **Videos:** Posters paste an unlisted **YouTube Shorts / Instagram Reel HTTPS URL** (₹0 video storage, saved on the pet page).
- **Moderation & Anti-Spam:**
  - `AUTO_PUBLISH="false"` (default): new posts enter `/admin` as `pending` until a moderator approves them.
  - `AUTO_PUBLISH="true"`: posts publish immediately, protected by **Cloudflare Turnstile**, server-side zero-sale keyword blocking, and **Auto-Hide on 3+ Reports** (`status = 'flagged'`).
- **Protected `/admin` Queue:** Requires the `ADMIN_TOKEN` secret passphrase (`HttpOnly` HMAC-SHA256 cookie).
- **Legal & Rights Pages:** `/terms`, `/privacy`, and `/grievance` (reads `GRIEVANCE_EMAIL` env var automatically).

---

## 3. Step-by-Step Upload to Client's Cloudflare Account (CLI Method — Recommended)

### Step 1: Switch Wrangler to the Client's Cloudflare Account
In PowerShell inside `c:\work\adopt`:
```powershell
npx wrangler logout
npx wrangler login
```
Your browser opens—**sign in with the client's Cloudflare account** and approve access. Confirm which account is active:
```powershell
npx wrangler whoami
```

### Step 2: Create the Cloudflare D1 Database & Apply Schema
1. Create the D1 database in the client's account (closest region to India is APAC, e.g. `apac` hint if prompted):
   ```powershell
   npx wrangler d1 create apna-dost-db
   ```
2. Copy the `database_id` printed in the terminal and replace `"00000000-0000-0000-0000-000000000000"` in [wrangler.jsonc](wrangler.jsonc).
3. Create the tables in the remote D1 database:
   ```powershell
   npx wrangler d1 execute apna-dost-db --remote --file=d1/schema.sql
   ```
*(Optional for local testing before deploying: run with `--local` instead of `--remote`.)*

### Step 3: Create the `SESSION` KV Namespace (Clears Astro KV Warning)
1. Create the KV namespace:
   ```powershell
   npx wrangler kv namespace create SESSION
   ```
2. Add the returned block to [wrangler.jsonc](wrangler.jsonc):
   ```jsonc
   "kv_namespaces": [
     {
       "binding": "SESSION",
       "id": "<PASTE_KV_ID_FROM_TERMINAL>"
     }
   ]
   ```

### Step 4: Configure Variables & Secrets (Client Account)
1. **Non-secret variables in [wrangler.jsonc](wrangler.jsonc) `"vars"`** (or in Cloudflare Dashboard → **Worker → Settings → Variables and Secrets**):
   - `GRIEVANCE_EMAIL`: e.g. `"help@yourdomain.in"` (displayed on `/grievance`)
   - `AUTO_PUBLISH`: `"false"` (moderator approves before live) or `"true"` (auto-publish + 3-report auto-hide)
   - `PUBLIC_TURNSTILE_SITE_KEY`: Site key from client's Cloudflare Dashboard → **Turnstile** (add your `.workers.dev` and custom domain + `localhost`)
2. **Encrypted secrets via Wrangler** (run once; Wrangler prompts securely so values are never stored in git):
   ```powershell
   npx wrangler secret put ADMIN_TOKEN
   ```
   *(Pick a strong passphrase—you will enter this on `/admin` to unlock moderation.)*
   Optional (recommended for production):
   ```powershell
   npx wrangler secret put TURNSTILE_SECRET_KEY
   npx wrangler secret put TELEGRAM_BOT_TOKEN
   npx wrangler secret put TELEGRAM_CHAT_ID
   ```

### Step 5: Update Domain & Sync Types
1. Update `site` in [astro.config.mjs](astro.config.mjs) and URLs in [public/robots.txt](public/robots.txt), [public/llms.txt](public/llms.txt), and [public/.well-known/ai-catalog.json](public/.well-known/ai-catalog.json) to match the client's final `.workers.dev` or custom domain.
2. Regenerate Worker types, check, build, and deploy:
   ```powershell
   npx wrangler types
   $env:ASTRO_TELEMETRY_DISABLED="1"
   npm run check
   npm run build
   npx wrangler deploy
   ```

---

## 4. Alternative: Auto-Deploy via Client's Cloudflare Dashboard + GitHub
If the client prefers automatic deploys on every `git push`:
1. Complete **Steps 2 & 3** above (or create the D1 database `apna-dost-db` and KV `SESSION` in the client's Cloudflare Dashboard, put their IDs in `wrangler.jsonc`, and run `d1/schema.sql` in the D1 Console in the dashboard, then push to GitHub).
2. In the client's Cloudflare Dashboard → **Compute (Workers) → Workers & Pages → Create → Import a repository**.
3. Connect the GitHub repo (`main` branch):
   - **Build command:** `npm run build`
   - **Deploy command:** `npx wrangler deploy`
   - **Build environment variable:** `ASTRO_TELEMETRY_DISABLED` = `1`
4. In the Worker's **Settings → Variables and Secrets**, add `ADMIN_TOKEN`, `GRIEVANCE_EMAIL`, `AUTO_PUBLISH`, `PUBLIC_TURNSTILE_SITE_KEY`, and `TURNSTILE_SECRET_KEY`.
5. In **Settings → Domains & Routes**, attach the client's custom domain (Cloudflare automatically provides HTTPS and hides personal server details behind its proxy).

---

## 5. Post-Deploy Verification Checklist
1. Open `https://<client-domain>/post` → upload 1–2 compressed photos, pin a location, submit → verify it saves without errors.
2. Open `https://<client-domain>/admin` → enter your `ADMIN_TOKEN` passphrase → verify the submission appears and click **Approve**.
3. Open the new `/animal/<slug>` page → test **Confirm adoption (₹0) & sign form** and **Report listing** → verify `/stories` updates.
4. Check `/sitemap.xml`, `/feeds/adoptable.json`, `/terms`, `/privacy`, and `/grievance` (confirm `GRIEVANCE_EMAIL` is shown).
5. In Cloudflare Security settings, verify **AI Bots / Bot Fight Mode** is not blocking search crawlers on `/adopt`, `/animal`, and `/guides`, and submit `/sitemap.xml` in Google Search Console & Bing Webmaster Tools.
