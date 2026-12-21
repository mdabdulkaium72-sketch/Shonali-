# ☀️ Shonali

**Spot a problem. Scan it. Solve it together.**

Shonali is a community problem-solving platform. Anyone can photograph a local
problem — a broken footpath, a leaking pipe, an overflowing drain — and get an
instant AI diagnosis, see how other communities around the world solved the
same issue, and find grants that can fund the fix. Contributors earn hero
points and climb the leaderboard.

Built with **Next.js 14 (App Router)**, **TypeScript**, **Tailwind CSS**
(gold theme `#F5B301`), **Supabase** (Postgres, Auth, Storage, Row Level
Security), and **Google Gemini** for image diagnosis.

> Built for communities everywhere.

## Features

- **AI problem scan** (`/scan`) — upload or take a photo of a problem; Gemini
  diagnoses it, suggests a category, and drafts a title and description.
- **Problem map** (`/map`) — every reported problem pinned by latitude /
  longitude, so you can see what needs fixing near you.
- **Problems feed** (`/problems`, `/problems/[id]`) — browse, upvote, and open
  a problem to read its AI diagnosis and community solutions.
- **Cross-border solutions** — solutions are tagged with the country they came
  from, so a fix that worked in one place can inspire another.
- **Grants directory** (`/grants`) — funding programmes with amount ranges,
  eligible categories/countries, deadlines, and apply links.
- **Leaderboard** (`/leaderboard`) — heroes ranked by `hero_points`.
- **Dashboard** (`/dashboard`) — your profile, your reported problems, and
  your contributions.
- **Auth + profiles** — Supabase Auth; a database trigger auto-creates a
  profile row on signup.
- **Secure by default** — Row Level Security on every table: public reads,
  users can only write their own rows, and non-owners may only upvote a
  problem (enforced by a trigger).

## Folder structure

```
shonali/
├── app/                        # Next.js 14 App Router
│   ├── layout.tsx              # Root layout (Navbar + Footer)
│   ├── page.tsx                # Home / landing page
│   ├── globals.css             # Tailwind + theme tokens (gold #F5B301)
│   ├── scan/
│   │   └── page.tsx            # Scan a problem (photo upload + AI diagnosis)
│   ├── map/
│   │   └── page.tsx            # Problem map
│   ├── problems/
│   │   ├── page.tsx            # Problems feed
│   │   └── [id]/
│   │       └── page.tsx        # Problem detail + solutions
│   ├── leaderboard/
│   │   └── page.tsx            # Hero leaderboard
│   ├── grants/
│   │   └── page.tsx            # Grants directory
│   ├── dashboard/
│   │   └── page.tsx            # User dashboard
│   └── api/
│       └── scan/
│           └── route.ts        # Server route: Gemini image diagnosis
├── components/
│   ├── Navbar.tsx              # Client nav: logo, links, mobile menu, CTA
│   ├── Footer.tsx              # Brand, nav columns, copyright
│   ├── ProblemCard.tsx         # Problem summary card (image, badges, upvotes)
│   └── ui/                     # shadcn-style primitives
│       ├── button.tsx          # Button + buttonVariants (cva + Radix Slot)
│       ├── card.tsx            # Card, CardHeader, CardTitle, …
│       ├── input.tsx           # Input
│       ├── badge.tsx           # Badge (default / secondary / outline)
│       ├── textarea.tsx        # Textarea
│       └── label.tsx           # Label
├── lib/
│   ├── types.ts                # Shared types (Problem, Solution, Grant, …)
│   ├── utils.ts                # cn() class-name helper
│   └── supabase/               # Supabase clients (browser + server)
├── public/                     # Static assets
├── supabase/
│   └── schema.sql              # Tables, RLS policies, trigger, storage, seeds
├── .env.local.example          # Environment variable template
├── tailwind.config.ts          # Tailwind config (gold: #F5B301)
├── tsconfig.json               # TypeScript config (@/* path alias)
└── package.json
```

## Local setup

### Prerequisites

- Node.js 18.17+ and npm
- A free [Supabase](https://supabase.com) account
- A free [Google Gemini API key](https://aistudio.google.com/apikey)

### 1. Install dependencies

```bash
git clone <your-repo-url> shonali
cd shonali
npm install
```

### 2. Configure environment variables

```bash
cp .env.local.example .env.local
```

Then fill in `.env.local` (see [Environment variables](#environment-variables)
below for where each value comes from).

### 3. Set up Supabase

Follow [Supabase setup](#supabase-setup) below, then run the schema.

### 4. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Supabase setup

1. Go to [supabase.com/dashboard](https://supabase.com/dashboard) and create a
   new project (pick a region close to your users and save the database
   password somewhere safe).
2. **Run the schema:** open **SQL Editor** in the left sidebar, paste the
   entire contents of [`supabase/schema.sql`](./supabase/schema.sql), and click
   **Run**. This creates:
   - Tables: `profiles`, `problems`, `solutions`, `grants`
   - Row Level Security policies (public read; authenticated users write only
     their own rows; authenticated upvote updates on `problems`)
   - A trigger that auto-creates a `profiles` row when a user signs up
   - The public `problem-images` Storage bucket (public read, authenticated
     upload)
   - A few example seed grants (replace them with real programmes before
     launch — edit rows in **Table Editor → grants**)
   
   The script is idempotent-ish, so it is safe to re-run after edits.
3. **Get your API keys:** go to **Project Settings → API** and copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **`anon` `public` key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. **Auth redirect URLs:** under **Authentication → URL Configuration**, set
   the Site URL to `http://localhost:3000` for local development (and add your
   production URL later), and add `http://localhost:3000/**` to the redirect
   allow list.

## Gemini API key setup

1. Go to [Google AI Studio](https://aistudio.google.com/apikey) and sign in
   with a Google account.
2. Click **Create API key** (create it in a new or existing Google Cloud
   project).
3. Copy the key into `.env.local` as `GEMINI_API_KEY`.

The key is used **server-side only** by `app/api/scan/route.ts` — it has no
`NEXT_PUBLIC_` prefix, so it is never shipped to the browser.

## Deploying to Vercel

1. Push the project to GitHub (make sure `.env.local` is **not** committed —
   it should be covered by `.gitignore`).
2. Go to [vercel.com/new](https://vercel.com/new) and import the repository.
   Vercel auto-detects Next.js; keep the default build settings
   (`npm run build`).
3. In **Settings → Environment Variables**, add all four variables from the
   table below. Set `NEXT_PUBLIC_SITE_URL` to your production URL
   (e.g. `https://shonali.vercel.app`).
4. Click **Deploy**.
5. After the first deploy, update Supabase **Authentication → URL
   Configuration**: set the Site URL to your production URL and add
   `https://<your-domain>/**` to the redirect allow list. If you change
   `NEXT_PUBLIC_SITE_URL` afterwards, redeploy so the new value is picked up.

## Environment variables

| Variable | Required | Where to get it | Notes |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase Dashboard → Project Settings → API → Project URL | e.g. `https://<project-ref>.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase Dashboard → Project Settings → API → `anon` `public` key | Browser-safe; data is protected by RLS |
| `GEMINI_API_KEY` | Yes | [aistudio.google.com/apikey](https://aistudio.google.com/apikey) → Create API key | Server-side only; never expose to the browser |
| `NEXT_PUBLIC_SITE_URL` | Yes | Your site's base URL | `http://localhost:3000` locally; production URL on Vercel |

See [`.env.local.example`](./.env.local.example) for a copy-ready template.

## Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the development server at http://localhost:3000 |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint over the project |

## Database overview

| Table | Purpose |
| --- | --- |
| `profiles` | One row per auth user: username, name, country/city, language, `hero_points` |
| `problems` | Reported problems: title, description, category, photo, coordinates, status, `ai_diagnosis`, upvotes |
| `solutions` | Community solutions per problem, tagged by country, with `steps` (JSON) and a `verified` flag |
| `grants` | Funding programmes: provider, amount range, categories/countries (JSON), deadline, apply URL |

Photos live in the public Supabase Storage bucket `problem-images`; the
resulting public URL is stored in `problems.image_url`.

---

Built for communities everywhere. ☀️
