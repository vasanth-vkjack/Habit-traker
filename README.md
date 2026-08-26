# Habit Tracker

Full-stack habit tracker: Next.js 14 (App Router) frontend + Express/Mongoose backend.

## Backend setup

```bash
cd backend
cp .env.example .env      # fill in MONGODB_URI and a real JWT_ACCESS_SECRET
npm install
npm run dev                # http://localhost:4000
```

## Frontend setup

```bash
cd frontend
cp .env.local.example .env.local
npm install
npx shadcn-ui@latest init  # optional — project already ships minimal Button/Input primitives
                            # under components/ui; run this if you want the full shadcn set
                            # (dialog, dropdown, tooltip, calendar) called for in the spec
npm run dev                 # http://localhost:3000
```

You'll need a MongoDB instance (local `mongod` or a free Atlas cluster) for the backend to connect to.

## What's built

- **Frontend:** auth pages (login/signup/forgot-password), route-protecting `middleware.ts`,
  the habit spreadsheet grid (`HabitGrid` → `HabitRow` → `DayCell`) wired to TanStack Query with
  optimistic checkbox toggles, habits management page, a full analytics page (completion trend
  line chart, weekly bar chart, per-habit pie breakdown, mood-vs-completion scatter chart, streak
  list, GitHub-style heatmap), a daily mood/motivation logger, Zustand stores for theme/calendar
  state, settings page, a logo + PWA-ready icons (dynamically generated, no image assets needed),
  and a web app manifest so the app can be installed to a home screen.
- **Backend:** all 5 Mongoose models, JWT access+refresh auth with rotation and httpOnly cookies,
  full habits CRUD (+archive+reorder), full logs CRUD (+upsert-on-toggle), daily-entries CRUD
  (mood/motivation), analytics endpoints (summary, streaks, heatmap, mood-correlation),
  rate-limited auth routes, centralized error handling.

## PWA setup

Installability is wired through `@ducanh2912/next-pwa` (App Router–compatible):
- `app/manifest.ts` — the web app manifest (name, icons, `display: standalone`, theme color)
- `app/icon.tsx` / `app/apple-icon.tsx` — favicon and iOS home-screen icon, generated at build
  time with `next/og` so there are no binary image assets to manage
- `app/icon-192/route.tsx` / `app/icon-512/route.tsx` — the manifest's required icon sizes,
  same generation approach
- `next.config.mjs` — wraps the app with `next-pwa`, generating the service worker on `next build`
  (disabled in dev by design — build and run `npm start` to test install/offline behavior)

To try it: `npm run build && npm run start`, then use the browser's install icon (Chrome/Edge) or
"Add to Home Screen" (iOS Safari, Android Chrome).

## Still TODO

- `/api/user/*` routes on the backend (profile edit, export, delete account — same pattern as
  habits/logs)
- Forgot-password email delivery (route exists, needs an email provider wired in)
- Drag-and-drop habit reordering UI (the `reorder` endpoint is ready)
- Dark mode CSS (the theme toggle currently just flips Zustand state)
- Web Push / email reminder digest
- Run `shadcn-ui init` if you want the full component set (dialog/dropdown/tooltip/calendar) called
  for in the original spec — the project currently ships minimal hand-written Button/Input only
