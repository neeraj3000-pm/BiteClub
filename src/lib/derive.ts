// Turns raw ratings and check-ins into what the screens show.
import { AREAS, isWithin } from "./seed";
import type { DB } from "./store";
import type { Category, Hygiene, Rush, Vendor } from "./types";

export const CATEGORIES: { id: Category; label: string; kn: string; photo: string }[] = [
  { id: "chaat", label: "Chaat", kn: "ಚಾಟ್", photo: "/photos/masalapuri.webp" },
  { id: "panipuri", label: "Pani Puri", kn: "ಪಾನಿ ಪುರಿ", photo: "/photos/panipuri.webp" },
  { id: "momos", label: "Momos", kn: "ಮೊಮೊ", photo: "/photos/momos.webp" },
  { id: "dosa", label: "Dosa & Idli", kn: "ದೋಸೆ", photo: "/photos/dosa.webp" },
  { id: "bajji", label: "Bajji & Bonda", kn: "ಬಜ್ಜಿ", photo: "/photos/mirchibajji.webp" },
  { id: "chai", label: "Chai", kn: "ಚಹಾ", photo: "/photos/chai.webp" },
  { id: "chinese", label: "Gobi & Rice", kn: "ಗೋಬಿ", photo: "/photos/gobi.webp" },
  { id: "sweets", label: "Sweets", kn: "ಸಿಹಿ", photo: "/photos/jalebi.webp" },
  { id: "juice", label: "Juice", kn: "ಜ್ಯೂಸ್", photo: "/photos/sugarcane.webp" },
  { id: "corn", label: "Corn", kn: "ಜೋಳ", photo: "/photos/corn.webp" },
];
export const catLabel = (c: Category) => CATEGORIES.find((x) => x.id === c)?.label ?? c;

const HOUR = 3_600_000;
const WEEK = 7 * 24 * HOUR;
const CRED_WEIGHT = 2; // Street Cred & Legend ratings count double, and we say so in the UI.

export interface Stats {
  avg: number;
  count: number;
  credCount: number;
  hygiene: { clean: number; okay: number; skip: number; total: number; label: string; tone: Hygiene | "none" };
  status: { kind: "spotted" | "usual" | "closed"; text: string; minsAgo?: number };
  rush?: Rush;
  recent: number; // ratings + check-ins in the last 7 days
  minPrice: number;
  dishes: { id: string; name: string; price: number; avg: number; count: number }[];
}

export function vendorStats(db: DB, v: Vendor): Stats {
  const rs = db.ratings.filter((r) => r.vendorId === v.id);
  let w = 0, sum = 0, credCount = 0;
  const hy = { clean: 0, okay: 0, skip: 0 };
  for (const r of rs) {
    const tier = db.people.get(r.by)?.tier;
    const isCred = tier === "streetcred" || tier === "legend";
    if (isCred) credCount++;
    const wt = isCred ? CRED_WEIGHT : 1;
    w += wt;
    sum += r.stars * wt;
    if (r.hygiene) hy[r.hygiene]++;
  }
  const total = hy.clean + hy.okay + hy.skip;
  const cleanPct = total ? hy.clean / total : 0;
  const skipPct = total ? hy.skip / total : 0;
  const tone: Stats["hygiene"]["tone"] = !total ? "none" : skipPct > 0.3 ? "skip" : cleanPct >= 0.6 ? "clean" : "okay";
  const label =
    tone === "none" ? "No hygiene ratings yet" : tone === "clean" ? `Looks clean · ${Math.round(cleanPct * 100)}%` : tone === "okay" ? "Mixed reviews on hygiene" : `${Math.round(skipPct * 100)}% said skip`;

  const sights = db.sightings.filter((s) => s.vendorId === v.id).sort((a, b) => b.createdAt - a.createdAt);
  const last = sights[0];
  const d = new Date(db.now);
  const hour = d.getHours() + d.getMinutes() / 60;
  let status: Stats["status"];
  if (last && db.now - last.createdAt < 2 * HOUR) {
    const m = Math.max(1, Math.round((db.now - last.createdAt) / 60000));
    status = { kind: "spotted", minsAgo: m, text: `Spotted open ${m < 60 ? `${m} min` : `${Math.round(m / 60)} hr`} ago` };
  } else if (isWithin(hour, v.opens, v.closes)) {
    status = { kind: "usual", text: `Usually open till ${fmtHour(v.closes)}` };
  } else {
    status = { kind: "closed", text: `Usually opens ${fmtHour(v.opens)}` };
  }
  const rushS = sights.find((s) => s.rush && db.now - s.createdAt < HOUR);

  const dishes = v.dishes.map((dish) => {
    const dr = rs.filter((r) => r.dishId === dish.id);
    return { ...dish, count: dr.length, avg: dr.length ? dr.reduce((a, r) => a + r.stars, 0) / dr.length : 0 };
  });

  return {
    avg: w ? sum / w : 0,
    count: rs.length,
    credCount,
    hygiene: { ...hy, total, label, tone },
    status,
    rush: rushS?.rush,
    recent: rs.filter((r) => db.now - r.createdAt < WEEK).length + sights.filter((s) => db.now - s.createdAt < WEEK).length,
    minPrice: Math.min(...v.dishes.map((x) => x.price)),
    dishes,
  };
}

export function fmtHour(h: number) {
  const hh = Math.floor(h) % 24;
  const mm = Math.round((h % 1) * 60);
  const suffix = hh >= 12 ? "pm" : "am";
  const h12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${h12}${mm ? `:${String(mm).padStart(2, "0")}` : ""}${suffix}`;
}

export function distanceM(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371000;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}

/** Walking time in streets, not "as the crow flies": ~1.3x detour at 75 m/min. */
export function walkText(m: number) {
  const mins = Math.max(1, Math.round((m * 1.3) / 75));
  if (mins > 25) return `🛵 ${Math.max(2, Math.round((m * 1.3) / 400))} min ride`;
  return `${mins} min walk`;
}

export const timeAgo = (now: number, t: number) => {
  const m = Math.round((now - t) / 60000);
  if (m < 60) return `${Math.max(1, m)}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  return d < 30 ? `${d}d ago` : `${Math.round(d / 30)}mo ago`;
};

export interface Ranked {
  v: Vendor;
  s: Stats;
  dist: number;
}

export function ranked(db: DB, here: { lat: number; lng: number }): Ranked[] {
  return db.vendors.map((v) => ({ v, s: vendorStats(db, v), dist: distanceM(here, v) }));
}

/** "#1 Pani Puri in Jayanagar": best-rated dish of each name per area (min 4 ratings). */
export function dishChampions(all: Ranked[]) {
  const best = new Map<string, { vendorId: string; dishId: string; avg: number }>();
  for (const { v, s } of all) {
    for (const d of s.dishes) {
      if (d.count < 4) continue;
      const key = `${v.area.split(" ")[0]}|${d.name.toLowerCase()}`;
      const cur = best.get(key);
      if (!cur || d.avg > cur.avg) best.set(key, { vendorId: v.id, dishId: d.id, avg: d.avg });
    }
  }
  const byDish = new Map<string, string>();
  for (const [key, val] of best) byDish.set(val.dishId, `#1 ${key.split("|")[1].replace(/\b\w/g, (c) => c.toUpperCase())} in ${key.split("|")[0]}`);
  return byDish;
}

export const areaCenter = (a: keyof typeof AREAS) => AREAS[a];

export interface TopList {
  slug: string;
  title: string;
  subtitle: string;
  by?: string;
  color: string;
  photo: string;
  pick: (all: Ranked[]) => Ranked[];
}

const byScore = (a: Ranked, b: Ranked) => b.s.avg * Math.log(b.s.count + 2) - a.s.avg * Math.log(a.s.count + 2);

export const TOP_LISTS: TopList[] = [
  {
    slug: "pani-puri-jayanagar",
    title: "Top Pani Puri in South Bengaluru",
    subtitle: "Ranked by dish ratings",
    color: "var(--chilli)",
    photo: "/photos/panipuri.webp",
    pick: (all) => all.filter((x) => x.v.dishes.some((d) => /puri/i.test(d.name))).sort(byScore).slice(0, 10),
  },
  {
    slug: "priyas-late-night",
    title: "Priya's After-10pm List",
    subtitle: "Curated by a Bite Club Legend",
    by: "priya",
    color: "var(--leaf)",
    photo: "/photos/gobi.webp",
    pick: (all) => all.filter((x) => x.v.closes >= 22.5).sort(byScore).slice(0, 10),
  },
  {
    slug: "under-50",
    title: "Full Meal, Under ₹50",
    subtitle: "Cheapest dish ₹50 or less",
    color: "var(--lime)",
    photo: "/photos/vadapav.webp",
    pick: (all) => all.filter((x) => x.s.minPrice <= 50).sort(byScore).slice(0, 10),
  },
  {
    slug: "cleanest",
    title: "Cleanest Carts in Town",
    subtitle: "Highest share of “clean” tags",
    color: "var(--sky)",
    photo: "/photos/idli.webp",
    pick: (all) =>
      all
        .filter((x) => x.s.hygiene.total >= 5)
        .sort((a, b) => b.s.hygiene.clean / b.s.hygiene.total - a.s.hygiene.clean / a.s.hygiene.total)
        .slice(0, 10),
  },
  {
    slug: "morning-tiffin",
    title: "Before-Office Tiffin",
    subtitle: "Open by 7:30am",
    color: "var(--turmeric)",
    photo: "/photos/dosa.webp",
    pick: (all) => all.filter((x) => x.v.opens <= 7.5).sort(byScore).slice(0, 10),
  },
];

/** Distance, time and spend for a food walk. Assumes ~10 min eating per stop. */
export function walkStats(db: DB, stops: string[]) {
  const vs = stops.map((id) => db.vendors.find((v) => v.id === id)).filter((v): v is Vendor => !!v);
  let m = 0;
  for (let i = 1; i < vs.length; i++) m += distanceM(vs[i - 1], vs[i]) * 1.3;
  const cost = vs.reduce((sum, v) => sum + Math.min(...v.dishes.map((d) => d.price)), 0);
  return { vendors: vs, km: m / 1000, mins: Math.round(m / 75 + vs.length * 10), cost };
}

/** Google Maps walking directions through every stop, in order. */
export function walkDirectionsUrl(vs: { lat: number; lng: number }[]) {
  if (!vs.length) return "#";
  const pt = (v: { lat: number; lng: number }) => `${v.lat},${v.lng}`;
  const dest = vs[vs.length - 1];
  const way = vs.slice(0, -1).map(pt).join("|");
  return `https://www.google.com/maps/dir/?api=1&travelmode=walking&destination=${pt(dest)}${way ? `&waypoints=${encodeURIComponent(way)}` : ""}`;
}
