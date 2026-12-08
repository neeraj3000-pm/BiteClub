"use client";
import { use, useMemo, useState } from "react";
import { browser } from "react-dom";
import Link from "next/link";
import { Info, RotateCcw } from "lucide-react";
import { TIERS, points, resetDemo, useDB } from "@/lib/store";
import { useHere } from "@/lib/here";
import { ranked, timeAgo } from "@/lib/derive";
import { RowCard } from "../StallCards";
import { Stars } from "../ui";
import { BottomNav } from "../BottomNav";
import { thumb } from "@/lib/photo";

const PERKS: Record<string, string> = {
  taster: "Rate anything. Every rating helps.",
  regular: "Your check-ins show up in “Spotted open”.",
  streetcred: "Your ratings count double, you get a badge, and you can publish food walks.",
  legend: "Curate Top 10 lists and write stall stories.",
};

export function MeScreen() {
  use(browser("Reads saved activity from this device."));
  const db = useDB();
  const here = useHere();
  const [confirm, setConfirm] = useState(false);
  const pts = points(db.saved);
  const tierIdx = TIERS.findIndex((t) => t.id === db.me.tier);
  const next = TIERS[tierIdx + 1];
  const pct = next ? ((pts - TIERS[tierIdx].min) / (next.min - TIERS[tierIdx].min)) * 100 : 100;

  const all = useMemo(() => ranked(db, here), [db, here]);
  const added = all.filter((r) => r.v.addedBy === db.me.id);
  const myRatings = [...db.saved.ratings].sort((a, b) => b.createdAt - a.createdAt);
  const myWalks = db.walks.filter((w) => w.by === db.me.id);
  const cred = db.me.tier === "streetcred" || db.me.tier === "legend";

  return (
    <div className="pb-32">
      <header className="flex items-center justify-between px-5 pt-[max(16px,env(safe-area-inset-top))]">
        <h1 className="display text-[34px]">Your Bite Club</h1>
        <Link href="/about" aria-label="About Bite Club" className="press flex h-11 w-11 items-center justify-center rounded-full bg-ink text-cream">
          <Info size={20} />
        </Link>
      </header>

      {/* Card */}
      <div className="relative mx-5 mt-4 overflow-hidden rounded-[30px] bg-leaf p-5 text-cream">
        <span className="display absolute -right-3 -top-3 flex h-24 w-24 rotate-12 items-center justify-center rounded-full bg-lime px-3 text-center text-[15px] leading-[0.9] text-leaf">
          {TIERS[tierIdx].label}
        </span>
        <p className="text-[13px] font-semibold uppercase tracking-wide text-lime">Member card</p>
        <p className="display mt-1 pr-20 text-[30px]">{db.me.name}</p>
        <p className="mt-1 text-[13px] text-cream/70">Anonymous for now. No login, no phone number.</p>

        <div className="mt-5 flex items-end justify-between">
          <p className="display text-[44px] text-lime">{pts}</p>
          <p className="pb-2 text-[13px] text-cream/80">{next ? `${next.min - pts} to ${next.label}` : "Top of the ladder 👑"}</p>
        </div>
        <div className="h-3 overflow-hidden rounded-full bg-cream/20">
          <div className="h-full rounded-full bg-lime transition-all" style={{ width: `${Math.max(4, Math.min(100, pct))}%` }} />
        </div>
      </div>

      {/* Ladder */}
      <div className="mx-5 mt-4 rounded-[24px] bg-paper p-4 ring-1 ring-line">
        <p className="display text-[22px]">The Street Cred ladder</p>
        <ol className="mt-3 space-y-2.5">
          {TIERS.map((t, i) => (
            <li key={t.id} className={`flex gap-3 ${i > tierIdx ? "opacity-55" : ""}`}>
              <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[12px] font-bold ${i <= tierIdx ? "bg-chilli text-white" : "bg-line"}`}>{i + 1}</span>
              <div>
                <p className="text-[14px] font-bold">
                  {t.label} <span className="font-medium text-muted">· {t.min}+ pts</span>
                </p>
                <p className="text-[13px] text-muted">{PERKS[t.id]}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-3 rounded-xl bg-cream px-3 py-2 text-[12.5px] text-muted">
          Points: rate a stall +10 (+3 dish, +3 hygiene, +5 photo) · check-in +5 · add a stall +25
        </p>
      </div>

      {/* Stats */}
      <div className="mx-5 mt-4 grid grid-cols-3 gap-2 text-center">
        {[
          [myRatings.length, "Rated"],
          [db.saved.sightings.length, "Check-ins"],
          [added.length, "Added"],
        ].map(([n, l]) => (
          <div key={l} className="rounded-[20px] bg-paper py-3 ring-1 ring-line">
            <p className="display text-[30px] text-chilli">{n}</p>
            <p className="text-[12px] font-semibold text-muted">{l}</p>
          </div>
        ))}
      </div>

      {/* Food walks */}
      <Link href="/walk/new" className="press mx-5 mt-4 flex items-center gap-3 rounded-[24px] bg-chilli p-4 text-white">
        <span className="text-3xl">🚶</span>
        <span className="flex-1">
          <span className="display block text-[22px] text-lime">Make a food walk</span>
          <span className="block text-[13px] text-white/85">{cred ? "Chain your favourite stalls into a crawl others can follow." : "Unlocks at Street Cred. Your route, your rules."}</span>
        </span>
        <span aria-hidden>{cred ? "→" : "🔒"}</span>
      </Link>
      {myWalks.length > 0 && (
        <div className="mx-5 mt-2 space-y-2">
          {myWalks.map((w) => (
            <Link key={w.id} href={`/walk?id=${w.id}`} className="press block rounded-2xl bg-paper p-3 font-bold ring-1 ring-line">
              🚶 {w.title} <span className="font-medium text-muted">· {w.stops.length} stops</span>
            </Link>
          ))}
        </div>
      )}

      {/* Activity */}
      <h2 className="display mx-5 mt-7 text-[24px]">Your ratings</h2>
      {myRatings.length ? (
        <div className="mx-5 mt-3 space-y-2">
          {myRatings.map((r) => {
            const v = db.vendors.find((x) => x.id === r.vendorId);
            if (!v) return null;
            return (
              <Link key={r.id} href={`/stall?id=${v.id}`} className="press flex items-center gap-3 rounded-2xl bg-paper p-2.5 ring-1 ring-line">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={thumb(v.photo)} alt="" loading="lazy" className="h-12 w-12 rounded-xl object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-1 font-bold">{v.name}</p>
                  <p className="text-[12px] text-muted">{timeAgo(db.now, r.createdAt)}</p>
                </div>
                <Stars value={r.stars} />
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="mx-5 mt-3 rounded-[24px] bg-paper p-5 text-center ring-1 ring-line">
          <p className="font-bold">No ratings yet.</p>
          <p className="mt-1 text-[14px] text-muted">The first rule of Bite Club: you DO talk about Bite Club. Go rate something.</p>
          <Link href="/map?open=1" className="press mt-4 inline-block rounded-full bg-chilli px-5 py-3 font-bold text-white">
            Find an open stall
          </Link>
        </div>
      )}

      {added.length > 0 && (
        <>
          <h2 className="display mx-5 mt-7 text-[24px]">Stalls you put on the map</h2>
          <div className="mx-5 mt-3 space-y-2">
            {added.map((r) => (
              <RowCard key={r.v.id} r={r} />
            ))}
          </div>
        </>
      )}

      <div className="mx-5 mt-8 text-center">
        {confirm ? (
          <div className="rounded-2xl bg-paper p-4 ring-1 ring-line">
            <p className="text-[14px] font-semibold">Clear your ratings, check-ins and added stalls on this device?</p>
            <div className="mt-3 flex gap-2">
              <button onClick={() => setConfirm(false)} className="press min-h-11 flex-1 rounded-full bg-cream font-bold ring-2 ring-line">
                Keep them
              </button>
              <button
                onClick={() => {
                  resetDemo();
                  setConfirm(false);
                }}
                className="press min-h-11 flex-1 rounded-full bg-ink font-bold text-cream"
              >
                Reset
              </button>
            </div>
          </div>
        ) : (
          <button onClick={() => setConfirm(true)} className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-muted underline underline-offset-2">
            <RotateCcw size={14} /> Reset demo data on this device
          </button>
        )}
      </div>
      <BottomNav />
    </div>
  );
}
