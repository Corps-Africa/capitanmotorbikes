# Capitan Motorbikes

Website and admin dashboard for **Capitan Motorbikes**, Tamale, Ghana: buy, sell and swap new and used motorbikes.

- **Public site:** home, motorbikes catalogue (search + filters), bike detail with photo gallery and
  WhatsApp enquiry, sell / swap form with photo upload, about, news, contact with Google Map.
- **Admin (`/admin`):** add/edit bikes with drag-and-drop photos, quick status (available / reserved /
  sold) and "featured" toggles, enquiries inbox, news posts, categories & brands, site settings
  (phone, WhatsApp, address, hours, hero text and photos), users.

## Stack

| | |
|---|---|
| Framework | Next.js 16 (App Router, Cache Components) + TypeScript + Tailwind CSS 4 |
| Database | Postgres via Vercel Marketplace (Neon) + Drizzle ORM |
| Photos | Vercel Blob (photos are resized in the browser before upload) |
| Auth | Email + password (bcrypt), signed session cookie (jose) |

## Deploying on Vercel

1. **Import the repo** in Vercel (New Project → `Corps-Africa/capitanmotorbikes`).
2. **Storage → Create Database → Neon (Postgres)** and connect it to the project. This adds
   `DATABASE_URL` (and `DATABASE_URL_UNPOOLED`) automatically.
3. **Storage → Create → Blob** and connect it. This adds `BLOB_READ_WRITE_TOKEN`.
4. **Settings → Environment Variables**, add:
   - `SESSION_SECRET`: a long random string (`openssl rand -base64 32`)
   - `NEXT_PUBLIC_SITE_URL`: e.g. `https://capitanmotorbikes.com` (no trailing slash)
5. **Deploy.** Every build runs database migrations first (`scripts/migrate.ts`), so the tables
   are created automatically.
6. **Create the first admin account** (once), from your computer:
   ```bash
   vercel env pull .env.local        # or copy DATABASE_URL into .env.local by hand
   # add ADMIN_EMAIL, ADMIN_PASSWORD (10+ chars), ADMIN_NAME to .env.local
   npm install
   npm run db:seed
   ```
   This also adds starter categories and brands (editable in the admin).
7. Sign in at `/admin`, fill in **Site settings** (WhatsApp number, phone, address, map location,
   hours), then start adding bikes.

## Local development

```bash
cp .env.example .env.local   # set DATABASE_URL, SESSION_SECRET, ADMIN_*
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

Without `BLOB_READ_WRITE_TOKEN`, uploaded photos are saved to `.local-uploads/` and served from
`/uploads/...` so everything works offline.

| Script | What it does |
|---|---|
| `npm run dev` | Dev server on http://localhost:3000 |
| `npm run build` | Runs migrations, then `next build` |
| `npm run db:generate` | Create a new migration after editing `src/db/schema.ts` |
| `npm run db:migrate` | Apply migrations |
| `npm run db:seed` | First admin + starter categories/brands (safe to re-run) |
| `npm run db:studio` | Browse the database |
| `npm run typecheck` / `npm run lint` | Checks |

## Project layout

```
src/
  app/(site)/        public pages (home, motorbikes, sell-swap, about, news, contact)
  app/admin/         login + dashboard (bikes, enquiries, posts, taxonomy, settings, users)
  app/actions/       server actions (public forms, admin, auth)
  app/api/admin/upload  photo upload endpoint (admin only)
  components/        UI (site + admin)
  db/                Drizzle schema + client
  lib/data.ts        cached public queries (tagged, refreshed when the admin saves)
  lib/admin-data.ts  admin queries (always check the session)
  proxy.ts           redirects signed-out visitors away from /admin
drizzle/             SQL migrations
scripts/             migrate + seed
```

## How caching works

Public pages are prerendered and cached. Every admin save calls `updateTag(...)` for the affected
data (`bikes`, `posts`, `settings`, `taxonomy`), so changes show on the website straight away.

## Content still needed from Capitan

High-resolution logo (the current one is cut from a small PNG), shop and bike photos, the bike list
with prices and specs, WhatsApp/phone/email, exact address or map pin, opening hours, about-us
text, and a domain name.
