"use client";
// The data layer. Everything the app reads or writes goes through here.
// Today: seed data + the browser's localStorage (per device, no server).
// Later: swap these functions for Supabase/Postgres calls; screens don't change.
import { useSyncExternalStore } from "react";
import { PEOPLE, SEED_VENDORS, SEED_WALKS, seedRatings, seedSightings } from "./seed";
import type { Person, Rating, Sighting, Vendor, Visit, Walk } from "./types";

/** In the real app we nudge ~30 min after a visit (time to eat and leave). The demo uses seconds. */
export const NUDGE_AFTER_MS = 30 * 60_000;
export const DEMO_NUDGE_AFTER_MS = 15_000;

const KEY = "biteclub:v1";

interface Saved {
  deviceId: string;
  handle: string;
  vendors: Vendor[];
  ratings: Rating[];
  sightings: Sighting[];
  visits?: Visit[];
  walks?: Walk[];
  demoCred?: boolean; // reviewer shortcut to try Street Cred-only features
  logoTaps?: number;
}

export interface DB {
  me: Person;
  vendors: Vendor[];
  ratings: Rating[];
  sightings: Sighting[];
  walks: Walk[];
  visits: Visit[];
  people: Map<string, Person>;
  saved: Saved;
  now: number;
}

const HANDLES = ["Hungry Maga", "Chaat Chaser", "Puri Pilgrim", "Momo Monk", "Bajji Bandit", "Chutney Champ", "Dosa Detective"];

function load(): Saved {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as Saved;
  } catch {}
  const id = crypto.randomUUID();
  const n = parseInt(id.slice(0, 4), 16);
  const fresh: Saved = {
    deviceId: id,
    handle: `${HANDLES[n % HANDLES.length]} #${(n % 9000) + 1000}`,
    vendors: [],
    ratings: [],
    sightings: [],
  };
  persist(fresh);
  return fresh;
}

function persist(s: Saved) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    // Storage full (usually a big photo). Keep working in memory.
  }
}

let snapshot: DB | null = null;
const listeners = new Set<() => void>();

function build(saved: Saved): DB {
  const now = Date.now();
  const tier = tierFor(points(saved));
  const me: Person = { id: saved.deviceId, name: saved.handle, tier: saved.demoCred && (tier === "taster" || tier === "regular") ? "streetcred" : tier };
  const people = new Map(PEOPLE.map((p) => [p.id, p]));
  people.set(me.id, me);
  return {
    me,
    now,
    people,
    saved,
    vendors: [...SEED_VENDORS, ...saved.vendors],
    ratings: [...seedRatings(now), ...saved.ratings],
    sightings: [...seedSightings(now), ...saved.sightings],
    walks: [...(saved.walks ?? []), ...SEED_WALKS],
    visits: saved.visits ?? [],
  };
}

function get(): DB {
  if (!snapshot) snapshot = build(load());
  return snapshot;
}

function update(fn: (s: Saved) => Saved) {
  const next = fn(get().saved);
  persist(next);
  snapshot = build(next);
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useDB(): DB {
  return useSyncExternalStore(subscribe, get, get);
}

// ---------- writes ----------

/** One rating per stall per device: rating again replaces your old one. */
export function saveRating(r: Omit<Rating, "id" | "by" | "createdAt">) {
  update((s) => ({
    ...s,
    ratings: [
      ...s.ratings.filter((x) => x.vendorId !== r.vendorId),
      { ...r, id: crypto.randomUUID(), by: s.deviceId, createdAt: Date.now() },
    ],
    visits: (s.visits ?? []).map((v) => (v.vendorId === r.vendorId ? { ...v, closed: true } : v)),
  }));
}

export function spotOpen(vendorId: string, rush?: Sighting["rush"]) {
  update((s) => ({ ...s, sightings: [...s.sightings, { vendorId, rush, by: s.deviceId, createdAt: Date.now() }] }));
  // Checking in means you're at the stall: queue a "How was it?" nudge.
  logVisit(vendorId, "checkin");
}

/** Records that you (probably) ate here, unless you already rated it or a nudge is pending. */
export function logVisit(vendorId: string, source: Visit["source"]) {
  const s = get().saved;
  if (s.ratings.some((r) => r.vendorId === vendorId)) return;
  if (source !== "demo" && (s.visits ?? []).some((v) => v.vendorId === vendorId && !v.closed)) return;
  const at = Date.now();
  const delay = source === "demo" ? DEMO_NUDGE_AFTER_MS : source === "directions" ? NUDGE_AFTER_MS + 20 * 60_000 : NUDGE_AFTER_MS;
  update((x) => ({
    ...x,
    visits: [...(x.visits ?? []).filter((v) => !(v.vendorId === vendorId && !v.closed)), { id: crypto.randomUUID(), vendorId, at, source, notifyAt: at + delay }],
  }));
}

export function markNotified(id: string) {
  update((s) => ({ ...s, visits: (s.visits ?? []).map((v) => (v.id === id ? { ...v, notified: true } : v)) }));
}

export function dismissVisit(id: string) {
  update((s) => ({ ...s, visits: (s.visits ?? []).map((v) => (v.id === id ? { ...v, closed: true } : v)) }));
}

export function saveWalk(w: Omit<Walk, "id" | "by" | "createdAt">): string {
  const id = `w-${crypto.randomUUID().slice(0, 8)}`;
  update((s) => ({ ...s, walks: [{ ...w, id, by: s.deviceId, createdAt: Date.now() }, ...(s.walks ?? [])] }));
  return id;
}

export function unlockDemoCred() {
  update((s) => ({ ...s, demoCred: true }));
}

export function addVendor(v: Omit<Vendor, "id" | "createdAt" | "addedBy" | "userAdded">): string {
  const id = `u-${crypto.randomUUID().slice(0, 8)}`;
  update((s) => ({
    ...s,
    vendors: [...s.vendors, { ...v, id, createdAt: Date.now(), addedBy: s.deviceId, userAdded: true }],
    sightings: [...s.sightings, { vendorId: id, by: s.deviceId, createdAt: Date.now() }],
  }));
  return id;
}

export function tapLogo(): number {
  let n = 0;
  update((s) => {
    n = (s.logoTaps ?? 0) + 1;
    return { ...s, logoTaps: n };
  });
  return n;
}

export function resetDemo() {
  localStorage.removeItem(KEY);
  snapshot = null;
  listeners.forEach((l) => l());
}

// ---------- Street Cred ----------

export const TIERS = [
  { id: "taster", label: "Taster", min: 0 },
  { id: "regular", label: "Regular", min: 60 },
  { id: "streetcred", label: "Street Cred", min: 150 },
  { id: "legend", label: "Legend", min: 400 },
] as const;

/** Street Cred for one rating: 10, plus 3 for the dish, 3 for hygiene, 5 for a photo. */
export const RATING_POINTS = (r: Pick<Rating, "dishId" | "hygiene" | "photo">) => 10 + (r.dishId ? 3 : 0) + (r.hygiene ? 3 : 0) + (r.photo ? 5 : 0);

export function points(s: Saved) {
  const rated = s.ratings.reduce((p, r) => p + RATING_POINTS(r), 0);
  return rated + s.sightings.length * 5 + s.vendors.length * 25;
}

export function tierFor(p: number): Person["tier"] {
  return [...TIERS].reverse().find((t) => p >= t.min)!.id;
}
