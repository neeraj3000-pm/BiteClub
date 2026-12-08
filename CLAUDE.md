# Bite Club: project guide

## What it is
A community-built street food rating app for Bengaluru, built as a clickable prototype for a PM take-home (RockED). The person reviewing it opens a link on their phone; it must feel like a real app.

## Principles
- **Community first, vendors later.** Nothing requires a vendor to sign up.
- **Rating is low-friction.** Only stars are required; everything else is one optional tap. Most ratings happen after eating, via the post-visit nudge.
- **Hygiene is its own signal**, separate from taste.
- **Dense in one area** (Jayanagar) beats thin across a city.
- **Personality, on purpose:** Bengaluru/Kannada humour, no generic AI look. Ask Neeraj before visual changes.

## Stack
Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind v4 · Leaflet/OSM · PWA (service worker in `public/sw.js`). Screens are client components rendered in the browser (`use(browser())` inside `<Suspense>`), because data lives in localStorage.

## Layout
- `src/lib/seed.ts`: synthetic stalls, people, ratings, walks
- `src/lib/store.ts`: the data layer (localStorage today, Supabase later)
- `src/lib/derive.ts`: stats, rankings, lists, walk maths
- `src/components/screens/*`: one file per screen
- `docs/schema.sql`: Postgres schema for the move to Supabase

## Non-goals (MVP)
Logins, vendor accounts, payments/UPI, ordering, comments/chat, price tracking, offline rating, coverage beyond the pilot area.

## Checks before pushing
`npx tsc --noEmit && npx eslint src && npx next build`, then click through at 390px width.
