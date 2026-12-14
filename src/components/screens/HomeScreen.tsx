"use client";
import { use, useMemo, useState } from "react";
import { browser } from "react-dom";
import Link from "next/link";
import { ChevronDown, Info, Search, X } from "lucide-react";
import { dismissVisit, tapLogo, useDB } from "@/lib/store";
import { AREA_LIST, setArea, useHere } from "@/lib/here";
import { CATEGORIES, TOP_LISTS, catLabel, ranked, walkStats } from "@/lib/derive";
import type { Area } from "@/lib/seed";
import { BlockCard, RowCard } from "../StallCards";
import { SectionTitle } from "../ui";
import { BottomNav } from "../BottomNav";
import { toast } from "../Toast";
import { ChilliRain } from "../ChilliRain";
import { thumb } from "@/lib/photo";

function greeting(h: number): [string, string] {
  if (h < 5) return ["Midnight egg rice", "hunters, we see you."];
  if (h < 11) return ["Chai first,", "decisions later."];
  if (h < 16) return ["Oota aytha?", "Let's fix that."];
  if (h < 20) return ["Evening chaat", "o'clock."];
  return ["Late night", "cravings?"];
}

export function HomeScreen() {
  use(browser("Reads saved ratings from this device."));
  const db = useDB();
  const here = useHere();
  const [q, setQ] = useState("");
  const [rain, setRain] = useState(0);

  const all = useMemo(() => ranked(db, here), [db, here]);
  const nearby = all.filter((r) => r.dist < 3500);
  const openNow = nearby
    .filter((r) => r.s.status.kind !== "closed")
    .sort((a, b) => (a.s.status.kind === "spotted" ? 0 : 1) - (b.s.status.kind === "spotted" ? 0 : 1) || a.dist - b.dist)
    .slice(0, 8);
  const trending = [...nearby].sort((a, b) => b.s.recent - a.s.recent).slice(0, 5);
  const spottedHour = all.filter((r) => r.s.status.kind === "spotted" && r.s.status.minsAgo! <= 60).length;
  const [l1, l2] = greeting(new Date(db.now).getHours());
  const pending = db.visits
    .filter((x) => !x.closed && x.notified)
    .map((x) => ({ x, v: db.vendors.find((v) => v.id === x.vendorId) }))
    .filter((p) => p.v);

  const query = q.trim().toLowerCase();
  const results = query
    ? all
        .filter(
          (r) =>
            r.v.name.toLowerCase().includes(query) ||
            catLabel(r.v.category).toLowerCase().includes(query) ||
            r.v.dishes.some((d) => d.name.toLowerCase().includes(query)) ||
            r.v.area.toLowerCase().includes(query),
        )
        .sort((a, b) => a.dist - b.dist)
    : [];

  const ticker = [
    `● ${spottedHour} stalls spotted open in the last hour`,
    trending[0] && `🔥 ${trending[0].v.name} is trending this week`,
    "Bengaluru forecast: 70% chance of rain, 100% chance of bajji",
    "Street Cred ratings count double. Earn yours.",
    "Rule #1 of Bite Club: you DO talk about Bite Club",
    trending[1] && `${trending[1].v.dishes[0].name} at ${trending[1].v.name} is going fast`,
  ].filter(Boolean) as string[];

  function onLogo() {
    const n = tapLogo();
    if (n % 7 === 0) {
      setRain((x) => x + 1);
      toast("You found it. The first rule of Bite Club: you DO talk about Bite Club. 🌶️");
    }
  }

  return (
    <div className="pb-32">
      {rain > 0 && <ChilliRain key={rain} />}

      {/* Header */}
      <header className="flex items-center justify-between px-5 pt-[max(16px,env(safe-area-inset-top))]">
        <button onClick={onLogo} className="display -rotate-2 rounded-xl bg-chilli px-2.5 py-1 text-[22px] text-lime" aria-label="Bite Club">
          Bite Club
        </button>
        <div className="flex items-center gap-2">
          <label className="relative flex min-h-11 items-center gap-1 rounded-full bg-paper px-3 text-[13px] font-semibold ring-1 ring-line">
            📍
            <select
              value={here.gps ? "" : here.label}
              onChange={(e) => setArea(e.target.value as Area)}
              className="max-w-[140px] appearance-none truncate bg-transparent pr-4 outline-none"
              aria-label="Area"
            >
              {here.gps && <option value="">Near you</option>}
              {AREA_LIST.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
            <ChevronDown size={14} className="pointer-events-none absolute right-2.5" />
          </label>
          <Link href="/about" aria-label="About Bite Club" className="press flex h-11 w-11 items-center justify-center rounded-full bg-ink text-cream">
            <Info size={20} />
          </Link>
        </div>
      </header>

      {/* Hero line */}
      <h1 className="display mt-5 px-5 text-[44px]">
        {l1}
        <br />
        <span className="text-chilli">{l2}</span>
      </h1>

      {/* Search */}
      <div className="mt-4 px-5">
        <div className="flex min-h-12 items-center gap-2 rounded-2xl bg-paper px-3.5 ring-2 ring-ink">
          <Search size={20} className="shrink-0" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Craving something? Try “momos”"
            className="w-full bg-transparent py-3 text-[15px] outline-none placeholder:text-muted"
          />
          {q && (
            <button onClick={() => setQ("")} aria-label="Clear search" className="p-1">
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      {query ? (
        <section className="mt-5 space-y-2.5 px-5">
          <p className="text-sm font-semibold text-muted">
            {results.length} stall{results.length === 1 ? "" : "s"} for “{q.trim()}”
          </p>
          {results.map((r) => (
            <RowCard key={r.v.id} r={r} />
          ))}
          {!results.length && (
            <div className="rounded-3xl bg-paper p-6 text-center ring-1 ring-line">
              <p className="display text-2xl">Nothing yet</p>
              <p className="mt-1 text-sm text-muted">Even Silk Board traffic moves faster than this search. Know a stall that sells it?</p>
              <Link href="/add" className="press mt-4 inline-block rounded-full bg-chilli px-5 py-3 font-bold text-white">
                Put it on the map
              </Link>
            </div>
          )}
        </section>
      ) : (
        <>
          {/* Ticker */}
          <div className="mt-5 -rotate-1 overflow-hidden bg-leaf py-2.5 text-lime">
            <div className="ticker-track flex w-max gap-8 whitespace-nowrap text-[14px] font-semibold">
              {[...ticker, ...ticker].map((t, i) => (
                <span key={i} className="flex items-center gap-8">
                  {t} <span className="text-chilli">✱</span>
                </span>
              ))}
            </div>
          </div>

          {/* Post-visit nudges waiting for a rating */}
          {pending.length > 0 && (
            <section className="mx-5 mt-6 rounded-[26px] bg-ink p-4 text-cream">
              <p className="display text-[24px] text-lime">How was it?</p>
              <p className="text-[13px] text-cream/70">You visited these. One tap helps the next person decide.</p>
              <div className="mt-3 space-y-2">
                {pending.map(({ x, v }) => (
                  <div key={x.id} className="flex items-center gap-3 rounded-2xl bg-cream/10 p-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={thumb(v!.photo)} alt="" className="h-12 w-12 rounded-xl object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 text-[14px] font-bold">{v!.name}</p>
                      <p className="text-[12px] text-cream/60">{Math.max(1, Math.round((db.now - x.at) / 60000))} min ago</p>
                    </div>
                    <Link href={`/stall?id=${v!.id}&src=nudge`} className="press rounded-full bg-chilli px-3.5 py-2 text-[13px] font-bold text-white">
                      Rate
                    </Link>
                    <button onClick={() => dismissVisit(x.id)} aria-label="Dismiss" className="p-1 text-cream/50">
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Cravings */}
          <section className="mt-6">
            <SectionTitle>What&apos;s the craving?</SectionTitle>
            {/* py-1.5 leaves room for the ring around each photo: scroll rows clip anything outside them. */}
            <div className="no-scrollbar flex gap-3 overflow-x-auto px-5 py-1.5">
              {CATEGORIES.map((c) => (
                <button key={c.id} onClick={() => setQ(c.label)} className="press flex w-[72px] shrink-0 flex-col items-center gap-1.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={thumb(c.photo)} alt="" className="h-[68px] w-[68px] rounded-full object-cover ring-[3px] ring-chilli ring-offset-2 ring-offset-cream" />
                  <span className="text-center text-[12px] font-semibold leading-tight">{c.label}</span>
                  <span className="-mt-1 font-kn text-[10px] text-muted">{c.kn}</span>
                </button>
              ))}
            </div>
          </section>

          {/* Open near you */}
          <section className="mt-7">
            <SectionTitle href="/map?open=1" cta="On the map">
              Open near you
            </SectionTitle>
            {openNow.length ? (
              <div className="no-scrollbar flex gap-3 overflow-x-auto px-5 pb-1">
                {openNow.map((r, i) => (
                  <BlockCard key={r.v.id} r={r} i={i} />
                ))}
              </div>
            ) : (
              <p className="mx-5 rounded-3xl bg-paper p-5 text-sm text-muted ring-1 ring-line">
                Everything nearby is shut right now. Street food sleeps too. Check back in a few hours, or switch area.
              </p>
            )}
          </section>

          {/* Trending */}
          <section className="mt-8">
            <SectionTitle>Trending this week 🔥</SectionTitle>
            <div className="space-y-2.5 px-5">
              {trending.map((r, i) => (
                <RowCard key={r.v.id} r={r} rank={i + 1} note={`🔥 ${r.s.recent} this week`} />
              ))}
            </div>
          </section>

          {/* Food walks */}
          <section className="mt-8">
            <SectionTitle href="/walk/new" cta="+ Make one">
              Food walks 🚶
            </SectionTitle>
            <div className="no-scrollbar flex gap-3 overflow-x-auto px-5 pb-1">
              {db.walks.map((w) => {
                const st = walkStats(db, w.stops);
                const by = db.people.get(w.by);
                const dark = w.color.includes("leaf") || w.color.includes("chilli");
                return (
                  <Link key={w.id} href={`/walk?id=${w.id}`} className={`press w-[260px] shrink-0 rounded-[26px] p-4 ${dark ? "text-cream" : "text-ink"}`} style={{ background: w.color }}>
                    <div className="flex -space-x-3">
                      {st.vendors.slice(0, 5).map((v) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img key={v.id} src={thumb(v.photo)} alt="" loading="lazy" className="h-11 w-11 rounded-full object-cover ring-[3px] ring-white/80" />
                      ))}
                    </div>
                    <p className="display mt-3 text-[24px]">{w.title}</p>
                    <p className={`mt-1 text-[12.5px] font-semibold ${dark ? "text-cream/80" : "text-ink/70"}`}>
                      {st.vendors.length} stops · ~₹{st.cost} · ~{st.mins} min
                    </p>
                    <p className={`mt-0.5 text-[12px] ${dark ? "text-cream/70" : "text-ink/60"}`}>by {by?.id === db.me.id ? "you" : by?.name}</p>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* Top lists */}
          <section className="mt-8">
            <SectionTitle>Top 10 lists</SectionTitle>
            <div className="no-scrollbar flex gap-3 overflow-x-auto px-5 pb-1">
              {TOP_LISTS.map((l) => {
                const dark = l.color.includes("leaf") || l.color.includes("chilli");
                return (
                  <Link key={l.slug} href={`/list?l=${l.slug}`} className="press relative flex h-[200px] w-[160px] shrink-0 flex-col justify-end overflow-hidden rounded-[26px] p-3" style={{ background: l.color }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={l.photo} alt="" loading="lazy" className="absolute -right-6 -top-6 h-[130px] w-[130px] rotate-6 rounded-full object-cover ring-4 ring-white/70" />
                    {l.by && <span className="relative mb-1 w-fit rounded-full bg-chilli px-2 py-0.5 text-[10px] font-bold uppercase text-white">Curated</span>}
                    <p className={`display relative text-[22px] ${dark ? "text-cream" : "text-ink"}`}>{l.title}</p>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* Add CTA */}
          <section className="mx-5 mt-8 overflow-hidden rounded-[28px] bg-chilli p-5 text-white">
            <p className="display text-[30px] text-lime">Your favourite cart isn&apos;t here?</p>
            <p className="mt-1.5 text-[15px] text-white/90">Put it on the map in 30 seconds. Photo, pin, done. Bengaluru will owe you one.</p>
            <Link href="/add" className="press mt-4 inline-block rounded-full bg-ink px-5 py-3 font-bold text-cream">
              + Add a stall
            </Link>
          </section>

          <p className="mt-8 px-5 text-center text-xs text-muted">
            Prototype for the RockED PM assignment · Synthetic data · Made in Bengaluru with too much pani puri
          </p>
        </>
      )}
      <BottomNav />
    </div>
  );
}
