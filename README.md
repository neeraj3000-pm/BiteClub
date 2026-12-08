# Bite Club 🌶️

**Rate Bengaluru's street food.** A community-built map of street food stalls: know what's open right now, what's clean, and which pani puri is actually the best.

Prototype for the RockED Product Manager assignment, by Neeraj P.

**Live:** https://bite-club-ten.vercel.app

**Validation & MVP Plan (2 pages):** https://bite-club-ten.vercel.app/BiteClub-Validation-and-MVP-Plan.pdf · **Explainer deck:** https://bite-club-ten.vercel.app/BiteClub-Explainer.pdf

## What you can do
- **Find** stalls near you: a vibe-first home (open now, trending, Top 10 lists, food walks) or the map
- **Know before you go:** "spotted open 12 min ago" check-ins, a rush meter, and a separate hygiene signal
- **Get asked after you eat:** check in, tap directions, or be near a stall, and Bite Club nudges you ~30 min later: "How was it?"
- **Rate in seconds:** stars (required), plus optional dish, hygiene, rush, tags and your own photo
- **Add a stall** that isn't on any map: drop a pin, a duplicate check ("is it one of these?"), five quick fields
- **Scan a stall's QR sticker** to open straight into rating, with no install and no login
- **Street Cred:** regulars earn points; Street Cred ratings count double, and members can publish food walks

## Run it locally
```bash
npm install
npm run dev
```
Open http://localhost:3000 (best in a phone-sized window).

## Stack
- **Next.js (App Router) + TypeScript + Tailwind CSS**, deployed on Vercel
- **Leaflet + OpenStreetMap** for maps (free, no API key)
- **Progressive web app:** installable to the home screen, with a service worker for patchy networks and notifications
- **Data:** synthetic seed data + the browser's localStorage, behind one data-layer file (`src/lib/store.ts`). The Postgres schema for moving to Supabase is in [`docs/schema.sql`](docs/schema.sql).

## Honest notes
- All stalls, people and ratings are synthetic. No real businesses.
- What a reviewer adds or rates is saved on their device only.
- Visit detection and the post-visit nudge are simulated in the browser. Production would use a geofence and server push.
- Food photos: [WordPress Photo Directory](https://wordpress.org/photos/) (CC0). Map data © OpenStreetMap contributors.
