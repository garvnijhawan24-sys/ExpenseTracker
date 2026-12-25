# NexusSpend

A budget and expense tracker built for **VIT Chennai** students.

Most budgeting apps assume you're paying monthly rent and buying groceries from scratch. At VIT Chennai, hostel and mess fees are already paid for the year, so what you're actually managing every month is your pocket money — late-night shawarmas, Gazebo breaks, Uber autos to Tambaram, weekend trips, and random UPI payments. NexusSpend is built around that.

## What it does

- **Daily Safe-to-Spend**  
  Instead of just showing a monthly total, the dashboard breaks down what you can comfortably spend *today*:
  ```
  (Monthly Budget - Planned Trips/Events - Spent So Far) / Days Left in Month
  ```
  Your **Emergency Buffer** stays in its own separate bucket so you don't accidentally spend it on food delivery.

- **Receipt, Screenshot & SMS Scanner (`/scan`)**  
  Upload a GPay/PhonePe/Paytm screenshot, a bill photo, or paste a bank debit SMS to pull out the merchant, amount, category, and fees before saving. Comes with 4 quick sample receipts to try out immediately. Uses Gemini (`gemini-2.5-flash`) if you add a `GEMINI_API_KEY`, and falls back to a local text parser otherwise.

- **Food & Transit Comparison (`/alternatives`)**  
  - **Food Compare:** Checks real campus prices alongside estimated checkout totals (base price + delivery + platform fee + packaging − typical coupon) on Swiggy, Zomato, EatSure, and Magicpin/ONDC. Includes quick links to check live prices in each app.
  - **Verified Campus & Nearby Menus:** Transcribed directly from menu boards:
    - **Gazebo** — 330 items across Gazebo Menu (Cafe & Bakery), Wajhiyyah Foods LLP, Gazebo Shawarma/Chaat/Millet Stall, and the Shakes, Waffles & Mojitos shop
    - **North Square** — 234 items across Alpha Menu, SRI'S Menu, and Hot & Cool
    - **Kunti Kolkata Rolls** — 101 rolls across Chicken, Paneer, Mushroom, Egg, Liver, and Veg Delight
  - **Cheapest Transit:** Compares MTC buses (515/555/570), EMU suburban trains, Metro, share autos, Rapido, autos, and cabs from VIT Chennai Gate 1 to Tambaram, Central, Airport, Sholinganallur/OMR, Guindy/Velachery, Marina Beach, and Kelambakkam.

- **Expenses Ledger (`/expenses`)**  
  Search, filter by category, add manual entries, track delivery fees separately, and export to CSV (with formula-injection protection).

- **Student Perks Checklist (`/perks`)**  
  A checklist of free tools and student discounts you can claim with your `@vitstudent.ac.in` ID (GitHub Student Pack, Notion Plus, Figma Education, JetBrains, Microsoft 365, Spotify/YouTube Student, Prime Youth, UNiDAYS) with progress tracking.

- **Monthly Wrapped (`/wrapped`)**  
  An 8-slide animated story recap (inspired by Spotify Wrapped) showing your top spot, total spend count-up, delivery fees converted into Gazebo shawarmas and Kunti egg rolls, category breakdown, emergency jar status, and spending persona. Use arrow keys, tap the sides, or pause/replay.

- **Set Budget (`/settings`)**  
  Set your monthly budget, emergency buffer goal, planned commitments (like a 2-day Pondicherry trip or club hoodie), category caps, display currency (`INR`, `USD`, `EUR`), and demo data reset controls.

- **Google Sign-In & Dark/Light Mode**  
  Sign in with your `@vitstudent.ac.in` Google account — every student ID gets its own separate workspace in SQLite. Includes a top-right Dark/Light mode toggle.

## Stack

- **Framework:** Next.js 15 (App Router), React 19, TypeScript
- **Styling:** Tailwind CSS v4
- **Charts:** Recharts
- **Database:** Built-in `node:sqlite` (Node 24 — zero native build tools needed; stored locally in `./data/nexus-spend-accounts.db`)
- **Auth:** Google Identity Services (`hosted_domain: vitstudent.ac.in`) + server-side token verification + HMAC-SHA256 signed `HttpOnly` session cookies
- **AI Parsing:** `@google/genai` (optional, falls back to local parser when no API key is set)

## Running it locally

Requires **Node.js 24+** (for built-in `node:sqlite`).

```bash
git clone https://github.com/garvnijhawan24-sys/ExpenseTracker.git
cd ExpenseTracker
npm install
npm run dev
```

Open `http://localhost:3000`.

### Environment variables

Copy `.env.example` to `.env.local` and fill in what you need:

```env
# Google OAuth 2.0 Client ID (Web application) for @vitstudent.ac.in sign-in
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com

# Optional: Gemini API key for live receipt image OCR
GEMINI_API_KEY=
GEMINI_MODEL=gemini-2.5-flash

# Optional: custom secret for signing session cookies (auto-generated in ./data/.session-secret if omitted)
SESSION_SECRET=
```

To set up the Google Client ID:
1. Open Google Cloud Console → **Google Auth Platform** → **Clients** → create an **OAuth client ID** (*Web application*).
2. Add `http://localhost:3000` and `http://127.0.0.1:3000` under **Authorized JavaScript origins**.
3. While in *Testing* mode, add the `@vitstudent.ac.in` emails you want to test with under **Audience → Test users**.
4. Paste the Client ID into `NEXT_PUBLIC_GOOGLE_CLIENT_ID` in `.env.local` and restart `npm run dev`.

## Security notes

- Session cookies are signed with **HMAC-SHA256** and checked with `crypto.timingSafeEqual` (tampered or unsigned cookies return `401`).
- State-changing routes verify same-origin requests and rate-limit auth/scan endpoints.
- Uploaded receipt images are checked by **magic bytes** (PNG, JPEG, WebP, GIF), capped at 6 MB, and `/api/parse-receipt` requires a signed-in session.
- HTTP headers include CSP, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, and `Referrer-Policy`.
- `.env.local` and `./data/` are gitignored so keys and local student records never get pushed.

## Honest caveats

- **Gazebo, North Square, and Kunti Rolls** prices come directly from menu board photos (prices can change at the stalls over time).
- **Swiggy, Zomato, EatSure, and Magicpin** don't offer free public live-pricing APIs, so online checkout totals are realistic Kelambakkam–Vandalur estimates with direct links to verify live prices in each app.
