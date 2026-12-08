// Synthetic seed data for the prototype. Names are generic and invented;
// none of these are real businesses.
import type { Category, Dish, HygieneCue, Person, Rating, Seating, Sighting, Vendor, Walk } from "./types";

export const AREAS = {
  "Jayanagar 3rd Block": { lat: 12.933, lng: 77.5815 },
  "Jayanagar 4th Block": { lat: 12.9293, lng: 77.5838 },
  Basavanagudi: { lat: 12.9431, lng: 77.5742 },
  "VV Puram": { lat: 12.9488, lng: 77.5739 },
  "CV Raman Nagar": { lat: 12.9857, lng: 77.6633 },
} as const;
export type Area = keyof typeof AREAS;
// The pilot starts in Jayanagar 3rd Block, a short walk from the 4th Block food streets.
export const HOME_AREA: Area = "Jayanagar 3rd Block";

type Row = [
  id: string,
  name: string,
  landmark: string,
  area: Area,
  dLat: number,
  dLng: number,
  category: Category,
  photo: string,
  hours: [number, number],
  dishes: [string, number][],
  extra?: Partial<Pick<Vendor, "since" | "story" | "reels" | "seating" | "scooterParking" | "cues">> & {
    q?: number; // quality 1-5
    h?: number; // hygiene 0-1
    pop?: number; // popularity multiplier
  },
];

const S = (text: string, by: string) => ({ text, by });

const ROWS: Row[] = [
  // Jayanagar 4th Block
  ["manju-masalapuri", "Manju's Masala Puri Gaadi", "Outside 4th Block complex, 11th Main gate", "Jayanagar 4th Block", 0.0004, -0.0006, "chaat", "masalapuri", [16, 22], [["Masala Puri", 50], ["Pani Puri", 40], ["Dahi Puri", 60]], { since: 1998, q: 4.7, h: 0.8, pop: 3, reels: 6, seating: "standing", story: S("Manju anna started with one steel bowl and a bicycle in '98. Today the queue starts before he's even lit the stove. Ask for extra crunch, he'll pretend to be annoyed and then give it anyway.", "priya") }],
  ["shivu-momos", "Shivu's Momo Point", "Next to the bus stop, 30th Cross", "Jayanagar 4th Block", -0.0011, 0.0009, "momos", "momos", [15.5, 22.5], [["Veg Steam Momos", 70], ["Chicken Steam Momos", 90], ["Fried Momos", 100]], { q: 4.5, h: 0.75, pop: 2.6, reels: 3, seating: "stools" }],
  ["corner-chaat", "Corner Chaat Stop", "Corner of 9th Main & 18th Cross", "Jayanagar 3rd Block", 0.0006, 0.0009, "chaat", "chaat", [16.5, 22], [["Sev Puri", 50], ["Papdi Chaat", 60], ["Bhel Puri", 45]], { q: 4.1, h: 0.6, pop: 1.4 }],
  ["anna-dosa-cart", "Anna's Butter Dosa Cart", "Opposite the 4th Block police station", "Jayanagar 4th Block", -0.0007, -0.0019, "dosa", "dosa", [7, 11.5], [["Butter Masala Dosa", 60], ["Open Butter Dosa", 55], ["Idli Vada", 40]], { since: 2006, q: 4.8, h: 0.9, pop: 2.4, seating: "standing", story: S("Opens at 7, sold out by 11. The butter goes on like he's paying for it personally. Morning walkers from the park basically keep this cart alive.", "arjun") }],
  ["bajji-bros", "Bajji Brothers", "Lane behind the vegetable market", "Jayanagar 4th Block", 0.0021, -0.0011, "bajji", "mirchibajji", [16, 21], [["Mirchi Bajji", 30], ["Aloo Bonda", 25], ["Onion Pakoda", 35]], { q: 4.3, h: 0.55, pop: 1.6, cues: ["bin"] }],
  ["chai-katte", "Chai Katte", "Under the big tree, 20th Cross", "Jayanagar 3rd Block", -0.0004, -0.0007, "chai", "chai", [6, 23], [["Cutting Chai", 15], ["Ginger Chai", 20], ["Bun Butter Jam", 30]], { q: 4.2, h: 0.7, pop: 2, seating: "stools", scooterParking: true }],
  ["jaggery-juice", "Kabbu Juice Cart", "Near the 4th Block bus depot entry", "Jayanagar 4th Block", 0.0009, 0.0024, "juice", "sugarcane", [10, 19], [["Sugarcane Juice", 30], ["Ginger-Lime Sugarcane", 40]], { q: 4.0, h: 0.65, pop: 1.1, scooterParking: true }],
  ["gobi-gaadi", "Gobi Gaadi 9th Block", "Footpath outside the ATM, 11th Main", "Jayanagar 4th Block", -0.0026, -0.0008, "chinese", "gobi", [17, 23.5], [["Gobi Manchurian", 70], ["Egg Fried Rice", 80], ["Veg Noodles", 70]], { q: 4.0, h: 0.45, pop: 1.8 }],
  ["thindi-raja", "Thindi Raja Pani Puri", "Outside the stationery shop, 10th Main", "Jayanagar 4th Block", 0.0003, 0.0011, "panipuri", "panipuri", [16, 21.5], [["Pani Puri", 40], ["Sukha Puri", 40], ["Masala Puri", 50]], { q: 4.4, h: 0.85, pop: 2.2, cues: ["covered", "water", "gloves"] }],
  ["late-night-egg", "Midnight Mohan's", "Outside the closed bank, 30th Cross", "Jayanagar 4th Block", -0.0014, 0.0022, "chinese", "gobi", [20, 25.5], [["Egg Rice", 70], ["Gobi Rice", 70], ["Omelette Pav", 50]], { q: 4.2, h: 0.5, pop: 1.3, scooterParking: true }],
  ["jalebi-junction", "Jalebi Junction", "Near the temple, 8th Block side", "Jayanagar 4th Block", 0.0028, 0.0005, "sweets", "jalebi", [16, 21], [["Hot Jalebi", 40], ["Jalebi + Rabdi", 70]], { q: 4.6, h: 0.7, pop: 1.2, since: 1989 }],
  ["corn-uncle", "Corn Uncle", "Park gate, 4th T Block side", "Jayanagar 4th Block", -0.0004, -0.0031, "corn", "corn", [16.5, 21], [["Masala Bhutta", 40], ["Butter Corn Cup", 50]], { q: 4.1, h: 0.75, pop: 0.9 }],
  ["kulfi-cycle", "Kulfi on a Cycle", "Moves between the park and the complex", "Jayanagar 4th Block", 0.0012, -0.0024, "sweets", "kulfi", [17, 22], [["Malai Kulfi", 40], ["Kesar Kulfi", 50]], { q: 4.3, h: 0.8, pop: 0.8 }],
  ["vadapav-corner", "Vada Pav Express", "Opposite the medical store, 9th Main", "Jayanagar 3rd Block", -0.0009, 0.0013, "bajji", "vadapav", [11, 21], [["Vada Pav", 30], ["Cheese Vada Pav", 50]], { q: 3.8, h: 0.6, pop: 1 }],
  ["samosa-stop", "Samosa Stop", "Lane next to the bakery, 17th Cross", "Jayanagar 3rd Block", 0.0011, -0.0004, "bajji", "samosa", [15, 20.5], [["Aloo Samosa", 20], ["Samosa Chaat", 50]], { q: 3.6, h: 0.4, pop: 0.7 }],
  ["idli-ajji", "Ajji's Idli Cart", "Outside the girls' school gate", "Jayanagar 4th Block", -0.0032, 0.0012, "dosa", "idli", [6.5, 10.5], [["Thatte Idli", 30], ["Idli Vada", 40], ["Kesari Bath", 30]], { since: 2001, q: 4.7, h: 0.9, pop: 1.2, story: S("Ajji has made thatte idli on the same stove for over twenty years. She'll ask if you've eaten properly. You haven't.", "priya") }],

  // Basavanagudi
  ["dvg-churumuri", "DVG Road Churumuri", "Near the Gandhi Bazaar circle", "Basavanagudi", 0.0006, 0.0012, "chaat", "churumuri", [16, 21.5], [["Churumuri", 30], ["Kadlekai Masala", 40]], { q: 4.5, h: 0.7, pop: 1.5, since: 1994 }],
  ["bull-temple-bajji", "Bull Temple Bajji Stand", "Road down from the Bull Temple", "Basavanagudi", -0.0009, -0.0014, "bajji", "bonda", [15.5, 20.5], [["Mysore Bonda", 30], ["Mirchi Bajji", 30]], { q: 4.2, h: 0.6, pop: 1.3 }],
  ["basava-pavbhaji", "Basava Pav Bhaji", "Near the Gandhi Bazaar flower market", "Basavanagudi", 0.0013, -0.0005, "chaat", "pavbhaji", [17, 22.5], [["Pav Bhaji", 80], ["Butter Pav Bhaji", 100]], { q: 4.0, h: 0.7, pop: 1.2, seating: "stools" }],
  ["gandhi-bazaar-chai", "Gandhi Bazaar Chai Point", "Next to the newspaper stall", "Basavanagudi", -0.0004, 0.0019, "chai", "chai", [6, 21], [["Cutting Chai", 15], ["Badam Milk", 30]], { q: 4.1, h: 0.75, pop: 1 }],

  // VV Puram (Thindi Beedi)
  ["thindi-beedi-dosa", "Thindi Beedi Benne Dosa", "Middle of Thindi Beedi, left side", "VV Puram", 0.0002, 0.0002, "dosa", "dosa", [17, 23], [["Benne Dosa", 70], ["Ragi Dosa", 70]], { q: 4.4, h: 0.65, pop: 2.4, reels: 9 }],
  ["thindi-beedi-jalebi", "Hot Jalebi Mane", "Thindi Beedi, near the entrance", "VV Puram", 0.0008, -0.0003, "sweets", "jalebi", [17, 23], [["Hot Jalebi", 40], ["Gulkand Jalebi", 60]], { q: 4.3, h: 0.6, pop: 1.6, reels: 4 }],
  ["thindi-beedi-gobi", "Thindi Beedi Gobi Corner", "End of Thindi Beedi, right side", "VV Puram", -0.0004, 0.0005, "chinese", "gobi", [17, 23.5], [["Gobi Manchurian", 80], ["Baby Corn Manchurian", 90]], { q: 4.0, h: 0.55, pop: 1.5 }],
  ["thindi-beedi-chaat", "Thindi Beedi Pani Puri", "Thindi Beedi, opposite the sweet shop", "VV Puram", 0.0005, 0.0008, "panipuri", "panipuri", [17, 23], [["Pani Puri", 40], ["Dahi Puri", 60]], { q: 3.9, h: 0.5, pop: 1.4 }],

  // CV Raman Nagar
  ["bangarpet-panipuri", "Bangarpet-Style Pani Puri", "Main road, near the metro pillar", "CV Raman Nagar", 0.0004, -0.0006, "panipuri", "panipuri", [16, 22], [["Bangarpet Pani Puri", 40], ["Masala Puri", 50], ["Nippattu Masala", 40]], { q: 4.8, h: 0.8, pop: 2.8, reels: 7, cues: ["covered", "water"], story: S("Bangarpet style: spicy-sour pani, a mashed peas filling and absolutely no sweet chutney. Purists cross the city for this. You'll know you're close when you hear the crunch.", "neeraj") }],
  ["cvr-momos", "Hill Momo House Cart", "Outside the DRDO township gate", "CV Raman Nagar", -0.0011, 0.0013, "momos", "momos", [16, 22], [["Veg Momos", 70], ["Paneer Momos", 90], ["Chilli Momos", 110]], { q: 4.2, h: 0.7, pop: 1.3 }],
  ["cvr-chai", "Night Shift Chai", "Near the hospital entrance", "CV Raman Nagar", 0.0015, 0.0007, "chai", "chai", [18, 26], [["Chai", 15], ["Maggi", 50], ["Bun Maska", 30]], { q: 4.0, h: 0.6, pop: 1.1 }],
];

// ---------- people ----------
export const PEOPLE: Person[] = [
  { id: "priya", name: "Priya K", tier: "legend" },
  { id: "arjun", name: "Arjun M", tier: "streetcred" },
  { id: "neeraj", name: "Neeraj P", tier: "streetcred" },
  { id: "divya", name: "Divya R", tier: "streetcred" },
  { id: "kiran", name: "Kiran S", tier: "regular" },
  { id: "farhan", name: "Farhan A", tier: "regular" },
  ...[
    "Ananya", "Rohit", "Sneha", "Vikram", "Meghana", "Rahul", "Pooja", "Aditya", "Nikhil", "Shreya",
    "Varun", "Kavya", "Siddharth", "Ishita", "Manoj", "Deepa", "Tejas", "Ritu", "Harsha", "Lakshmi",
  ].map((n, i) => ({ id: `p${i}`, name: `${n} ${"BCDGHJKLMNPRSTV"[i % 15]}`, tier: (i % 4 === 0 ? "regular" : "taster") as Person["tier"] })),
];

const DEFAULT_CUES: Record<number, HygieneCue[]> = {
  0: [],
  1: ["bin"],
  2: ["covered", "bin"],
  3: ["covered", "water", "bin"],
};

export const SEED_VENDORS: Vendor[] = ROWS.map(([id, name, landmark, area, dLat, dLng, category, photo, [opens, closes], dishes, extra = {}], i) => {
  const base = AREAS[area];
  const h = extra.h ?? 0.6;
  return {
    id,
    name,
    landmark,
    area,
    lat: base.lat + dLat,
    lng: base.lng + dLng,
    category,
    photo: `/photos/${photo}.webp`,
    dishes: dishes.map(([n, p], j): Dish => ({ id: `${id}-d${j}`, name: n, price: p })),
    opens,
    closes,
    seating: (extra.seating ?? (i % 3 === 0 ? "stools" : "standing")) as Seating,
    scooterParking: extra.scooterParking ?? i % 2 === 0,
    cues: extra.cues ?? DEFAULT_CUES[Math.min(3, Math.round(h * 4) - 1)] ?? [],
    since: extra.since,
    story: extra.story,
    reels: extra.reels,
    addedBy: PEOPLE[i % 6].id,
    createdAt: Date.UTC(2026, 9, 1 + (i % 28)),
  };
});

/** Per-vendor tuning used to generate believable ratings. */
export const SEED_PROFILE: Record<string, { q: number; h: number; pop: number }> = Object.fromEntries(
  ROWS.map((r) => [r[0], { q: r[10]?.q ?? 4, h: r[10]?.h ?? 0.6, pop: r[10]?.pop ?? 1 }]),
);

// ---------- deterministic randomness ----------
function hashStr(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
export function rng(seed: string) {
  let a = hashStr(seed);
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const DISH_PHOTOS: [RegExp, string][] = [
  [/pani|sukha|dahi puri|gol/i, "panipuri"], [/masala puri|nippattu/i, "masalapuri"], [/dosa/i, "dosa"], [/idli/i, "idli"],
  [/momo/i, "momos"], [/jalebi/i, "jalebi"], [/chai|tea|bun/i, "chai"], [/bajji|pakoda/i, "mirchibajji"], [/bonda/i, "bonda"],
  [/samosa/i, "samosa"], [/vada pav/i, "vadapav"], [/pav bhaji/i, "pavbhaji"], [/gobi|manchurian|rice|noodle/i, "gobi"],
  [/corn|bhutta/i, "corn"], [/kulfi/i, "kulfi"], [/sugarcane/i, "sugarcane"], [/churumuri|kadlekai|bhel|sev|papdi/i, "churumuri"],
];
export const dishPhoto = (name: string) => {
  const hit = DISH_PHOTOS.find(([re]) => re.test(name));
  return hit ? `/photos/${hit[1]}.webp` : undefined;
};

const TAGS = ["Spicy 🌶️", "Big portion", "Worth the wait", "Cash only", "Quick service", "Friendly anna"];
const DAY = 86_400_000;

/** Ratings are generated relative to "now" so the prototype always looks alive. */
export function seedRatings(now: number): Rating[] {
  const out: Rating[] = [];
  for (const v of SEED_VENDORS) {
    const prof = SEED_PROFILE[v.id];
    const r = rng(`ratings-${v.id}`);
    const n = Math.round(10 + prof.pop * 22 + r() * 12);
    for (let i = 0; i < n; i++) {
      const person = PEOPLE[Math.floor(r() * PEOPLE.length)];
      const noise = (r() + r() + r()) / 3 - 0.5; // ~[-0.5, 0.5]
      const stars = Math.max(1, Math.min(5, Math.round(prof.q + noise * 2.2)));
      const hr = r();
      const hygiene = r() < 0.7 ? (hr < prof.h ? "clean" : hr < prof.h + (1 - prof.h) * 0.65 ? "okay" : "skip") : undefined;
      // Popular stalls get proportionally more recent ratings (drives "Trending").
      const ageDays = Math.pow(r(), 1 + prof.pop * 0.6) * 75;
      const tagCount = r() < 0.5 ? Math.floor(r() * 3) : 0;
      const dish = r() < 0.75 ? v.dishes[Math.floor(r() * Math.min(2, v.dishes.length))] : undefined;
      out.push({
        id: `seed-${v.id}-${i}`,
        vendorId: v.id,
        dishId: dish?.id,
        photo: dish && r() < 0.14 ? dishPhoto(dish.name) : undefined,
        stars,
        hygiene,
        tags: Array.from({ length: tagCount }, () => TAGS[Math.floor(r() * TAGS.length)]).filter((t, k, a) => a.indexOf(t) === k),
        by: person.id,
        createdAt: now - ageDays * DAY - r() * DAY,
        secondsToRate: Math.round(4 + r() * 9),
      });
    }
  }
  return out;
}

/** "Spotted open" check-ins for stalls that are usually open right now. */
export function seedSightings(now: number): Sighting[] {
  const out: Sighting[] = [];
  const d = new Date(now);
  const hour = d.getHours() + d.getMinutes() / 60;
  const bucket = `${d.toDateString()}-${Math.floor(hour * 2)}`;
  for (const v of SEED_VENDORS) {
    const r = rng(`sight-${v.id}-${bucket}`);
    const open = isWithin(hour, v.opens, v.closes);
    if (!open) continue;
    const sinceOpen = ((hour - v.opens + 24) % 24) * 60;
    if (r() > 0.75 || sinceOpen < 10) continue;
    const minsAgo = Math.min(sinceOpen - 2, 3 + r() * 80);
    const prof = SEED_PROFILE[v.id];
    const peak = hour >= 18 && hour <= 21;
    const x = r() * prof.pop + (peak ? 1.2 : 0);
    out.push({
      vendorId: v.id,
      by: PEOPLE[Math.floor(r() * PEOPLE.length)].id,
      createdAt: now - minsAgo * 60_000,
      rush: x > 2.4 ? "packed" : x > 1.2 ? "busy" : "quiet",
    });
  }
  return out;
}

export function isWithin(hour: number, opens: number, closes: number) {
  if (closes > 24) return hour >= opens || hour < closes - 24;
  return hour >= opens && hour < closes;
}

export const SEED_WALKS: Walk[] = [
  {
    id: "jayanagar-evening-crawl",
    title: "Jayanagar Evening Crawl",
    blurb: "Start savoury, end sweet. Go after 6pm, come hungry, wear shoes you can walk in.",
    by: "priya",
    stops: ["manju-masalapuri", "thindi-raja", "bajji-bros", "jalebi-junction", "kulfi-cycle"],
    color: "var(--chilli)",
    createdAt: Date.UTC(2026, 10, 2),
  },
  {
    id: "thindi-beedi-4-bites",
    title: "Thindi Beedi in 4 Bites",
    blurb: "VV Puram's food street is overwhelming the first time. This is the order that works.",
    by: "arjun",
    stops: ["thindi-beedi-chaat", "thindi-beedi-dosa", "thindi-beedi-gobi", "thindi-beedi-jalebi"],
    color: "var(--leaf)",
    createdAt: Date.UTC(2026, 10, 9),
  },
  {
    id: "before-office-tiffin",
    title: "Before-Office Tiffin Run",
    blurb: "Idli, dosa, chai, done by 9:30. Built for people who walk to work in Jayanagar.",
    by: "divya",
    stops: ["idli-ajji", "anna-dosa-cart", "chai-katte"],
    color: "var(--turmeric)",
    createdAt: Date.UTC(2026, 10, 16),
  },
];
