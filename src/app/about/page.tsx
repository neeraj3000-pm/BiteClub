import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SimulateVisitButton } from "@/components/SimulateVisitButton";

export const metadata = { title: "About · Bite Club" };

const HOW = [
  { n: "01", t: "Find", d: "What's open near you, what's trending, Top 10 lists, or the map.", c: "bg-lime" },
  { n: "02", t: "Know before you go", d: "“Spotted open 12 min ago”, how packed it is, and whether it looks clean.", c: "bg-sky" },
  { n: "03", t: "Asked after you eat", d: "Check in, tap directions or just be there: ~30 min later we ask “How was it?”", c: "bg-pink" },
  { n: "04", t: "Rate in seconds", d: "Stars are the only must. Dish, hygiene, rush and your photo are one tap each.", c: "bg-turmeric" },
  { n: "05", t: "Put it on the map", d: "Most carts aren't on any map. Pin, name, dish, done, with a duplicate check.", c: "bg-leaf-soft" },
  { n: "06", t: "Walks & lists by locals", d: "Street Cred members publish food walks. Their ratings count double.", c: "bg-cream ring-1 ring-line" },
];

const TRY = [
  { href: "/map?open=1", t: "Find a stall that's open right now", s: "Map → Open now filter" },
  { href: "/stall?id=thindi-raja", t: "Rate a stall, add your own photo", s: "Stars → dish → hygiene → photo" },
  { href: "/add", t: "Add a stall that isn't on the map", s: "Pin → “is it one of these?” → details" },
  { href: "/stall?id=manju-masalapuri&src=qr", t: "Scan a stall's QR sticker", s: "Opens straight into rating, no install" },
  { href: "/walk?id=jayanagar-evening-crawl", t: "Follow a Legend's food walk", s: "5 stops, with real walking directions" },
  { href: "/walk/new", t: "Make your own food walk", s: "Locked until Street Cred (reviewer unlock inside)" },
];

const STACK = ["Next.js 16", "React 19", "TypeScript", "Tailwind CSS", "Leaflet + OpenStreetMap", "PWA (service worker)", "Vercel"];

// The data folder, and what happens to each file when we move to a real database.
const DATA_FILES = [
  { f: "seed.ts", d: "The made-up stalls, people and ratings.", later: "Replaced by real rows in the database." },
  { f: "store.ts", d: "The only file that reads or saves data. Today it uses this phone's storage.", later: "Swapped for Supabase calls. Screens don't change." },
  { f: "derive.ts", d: "Scores, “open now”, hygiene verdicts, rankings, walk maths.", later: "Stays as is; heavy parts can move into the database." },
  { f: "schema.sql", d: "The Postgres tables, already designed: people, stalls, dishes, ratings, check-ins, visits, walks.", later: "Run once to create the database." },
];

const PHASES = [
  {
    t: "Pilot · 6 weeks in Jayanagar",
    c: "bg-lime",
    items: ["40 stalls seeded by us", "Add a stall + duplicate check", "Ratings: stars, dish, hygiene, photo", "“Spotted open” check-ins", "Post-visit “How was it?” nudge", "Phone-OTP login, shared database", "Simple admin to merge / remove"],
  },
  {
    t: "Phase 2 · Trust & vendors",
    c: "bg-sky",
    items: ["Street Cred weighting live", "Food walks + curated lists", "QR stickers at carts", "Vendors claim their page: hours, “I'm open”", "Geofenced visits + push", "Fake-review detection", "3 more neighbourhoods"],
  },
  {
    t: "Phase 3 · Business",
    c: "bg-pink",
    items: ["Brand-funded “Clean Cart” kits + sampling", "Vendor credit referrals (with consent)", "Ticketed food walks", "City-wide, then Pune/Chennai"],
  },
];

export default function About() {
  return (
    <div className="pb-14">
      <div className="bg-chilli px-5 pb-8 pt-[max(16px,env(safe-area-inset-top))] text-white">
        <Link href="/" aria-label="Back" className="press flex h-11 w-11 items-center justify-center rounded-full bg-cream text-ink">
          <ArrowLeft size={22} />
        </Link>
        <p className="mt-6 text-[14px] font-bold uppercase tracking-wide text-lime">The first rule of Bite Club:</p>
        <h1 className="display mt-1 text-[54px]">
          You <span className="text-lime">do</span> talk about Bite Club.
        </h1>
        <p className="mt-4 text-[16px] leading-relaxed text-white/90">
          A community-built map of Bengaluru&apos;s street food, where locals put stalls on the map, everyone rates the dishes in seconds, and you can see at a
          glance whether a stall is <b>clean, open and busy right now</b>.
        </p>
      </div>

      <section className="px-5 pt-7">
        <h2 className="display text-[28px]">Why this exists</h2>
        <p className="mt-2 text-[15.5px] leading-relaxed">
          I&apos;ve ridden my scooter to my favourite momo stand more than once, only to find it shut. Street food is some of the best food in this city, and almost none of it is
          rated, listed, or even on a map. The carts move, the timings change, and the only reviews are a friend saying “trust me da”.
        </p>
        <p className="mt-2 text-[15.5px] leading-relaxed">Bite Club is built for the person standing on the street deciding where to eat, and for the regular who wants their favourite cart to get its due.</p>
      </section>

      <section className="px-5 pt-7">
        <h2 className="display text-[28px]">How it works</h2>
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          {HOW.map((h) => (
            <div key={h.n} className={`rounded-[22px] p-3.5 ${h.c}`}>
              <p className="display text-[26px] text-ink/40">{h.n}</p>
              <p className="mt-1 text-[15px] font-bold leading-tight">{h.t}</p>
              <p className="mt-1 text-[12.5px] leading-snug text-ink/75">{h.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-5 mt-7 rounded-[26px] bg-ink p-5 text-cream">
        <h2 className="display text-[26px] text-lime">Why community, not vendors?</h2>
        <ul className="mt-2 space-y-2 text-[14px] leading-relaxed text-cream/90">
          <li>
            <b className="text-cream">Vendors are busy cooking.</b> Apps that need stalls to sign up, update hours or pay struggle to get listings. We need nothing from them on day one.
          </li>
          <li>
            <b className="text-cream">Eaters are already the experts.</b> They know which cart is open, clean and worth it. We just give them one tap to say so.
          </li>
          <li>
            <b className="text-cream">Vendors come later, pulled in by demand:</b> a QR sticker, then claiming their page once it already sends them customers.
          </li>
        </ul>
      </section>

      <section className="px-5 pt-7">
        <h2 className="display text-[28px]">Reviewer? Try these</h2>
        <div className="mt-3">
          <SimulateVisitButton vendorId="manju-masalapuri" name="Manju's Masala Puri Gaadi" />
        </div>
        <ol className="mt-2 space-y-2">
          {TRY.map((t, i) => (
            <li key={t.href}>
              <Link href={t.href} className="press flex items-center gap-3 rounded-2xl bg-paper p-3 ring-1 ring-line">
                <span className="display flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink text-[18px] text-lime">{i + 1}</span>
                <span className="flex-1">
                  <span className="block text-[14.5px] font-bold">{t.t}</span>
                  <span className="block text-[12.5px] text-muted">{t.s}</span>
                </span>
                <span aria-hidden>→</span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-5 mt-7 rounded-[26px] bg-leaf p-5 text-cream">
        <h2 className="display text-[26px] text-lime">Install it like an app</h2>
        <p className="mt-2 text-[14.5px] leading-relaxed text-cream/90">
          Bite Club is a <b>progressive web app</b>: a website that behaves like a native app. Add it to your home screen and it opens full-screen with its own icon, no app
          store needed. Pages you&apos;ve opened keep working on patchy network at the stall.
        </p>
        <ul className="mt-3 space-y-1 text-[13.5px] text-cream/85">
          <li>
            <b className="text-cream">iPhone:</b> Share → Add to Home Screen
          </li>
          <li>
            <b className="text-cream">Android:</b> ⋮ menu → Install app
          </li>
        </ul>
      </section>

      <section className="px-5 pt-7">
        <h2 className="display text-[28px]">The MVP, on purpose</h2>
        <p className="mt-1 text-[14px] text-muted">
          This prototype shows where the product goes. The pilot is a deliberate subset: just enough to prove find → go → eat → get nudged → rate in one
          neighbourhood. Rankings are never for sale.
        </p>
        <div className="mt-3 space-y-2.5">
          {PHASES.map((p) => (
            <div key={p.t} className={`rounded-[22px] p-4 ${p.c}`}>
              <p className="display text-[20px]">{p.t}</p>
              <ul className="mt-1.5 grid grid-cols-2 gap-x-3 gap-y-1 text-[12.5px] leading-snug">
                {p.items.map((i) => (
                  <li key={i}>• {i}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="px-5 pt-7">
        <h2 className="display text-[28px]">How it&apos;s built</h2>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {STACK.map((t) => (
            <span key={t} className="rounded-full bg-paper px-3 py-1 text-[13px] font-semibold ring-1 ring-line">
              {t}
            </span>
          ))}
        </div>
        <div className="mt-4 rounded-[24px] bg-ink p-4 text-cream">
          <p className="display text-[22px] text-lime">Ready for a real database</p>
          <p className="mt-1 text-[13.5px] leading-relaxed text-cream/80">
            Today everything is saved on your phone, so the prototype needs no server. The code is split so that moving to <b className="text-cream">Supabase</b>{" "}
            (a hosted Postgres database) changes one file, not the app:
          </p>
          <div className="mt-3 space-y-2">
            {DATA_FILES.map((x) => (
              <div key={x.f} className="rounded-2xl bg-cream/10 p-3">
                <p className="font-mono text-[13px] font-bold text-lime">{x.f}</p>
                <p className="mt-0.5 text-[13px] leading-snug">{x.d}</p>
                <p className="mt-0.5 text-[12.5px] leading-snug text-cream/65">Later: {x.later}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[13px] leading-relaxed text-cream/80">
            The switch: create the database from <span className="font-mono">schema.sql</span>, load the stalls, swap <span className="font-mono">store.ts</span>, add phone-OTP
            login. The schema already enforces one rating per person per stall and finds “stalls near me” fast (PostGIS).
          </p>
          <a
            href="https://github.com/neeraj3000-pm/biteclub"
            target="_blank"
            rel="noreferrer"
            className="press mt-3 inline-block rounded-full bg-lime px-4 py-2 text-[13.5px] font-bold text-leaf"
          >
            See the code on GitHub ↗
          </a>
        </div>
      </section>

      <section className="px-5 pt-7">
        <h2 className="display text-[28px]">Honest notes</h2>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[14px] leading-relaxed text-muted">
          <li>Every stall, person and rating here is synthetic. Any resemblance to your favourite cart is the point, not a fact.</li>
          <li>What you add or rate is saved on your device only, so other people won&apos;t see it. The data layer is built to swap to a shared database later.</li>
          <li>Location defaults to Jayanagar 3rd Block, the pilot area. Tap the locate button to use your real location.</li>
          <li>
            Visit detection and the nudge are simulated in the browser. The real app would use a geofence (5+ minutes within 50 m of a stall) and server-sent push. On
            iPhone, notifications need the app added to your home screen; otherwise you&apos;ll see an in-app banner.
          </li>
          <li>Food photos: WordPress Photo Directory (CC0). Map: © OpenStreetMap contributors.</li>
        </ul>
      </section>

      <p className="mt-10 px-5 text-center text-[13px] text-muted">
        Built by <b className="text-ink">Neeraj P</b> for the RockED Product Manager assignment · December 2026
      </p>
    </div>
  );
}
