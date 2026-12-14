"use client";
import { use, useMemo } from "react";
import { browser } from "react-dom";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Footprints } from "lucide-react";
import { useDB } from "@/lib/store";
import { useHere } from "@/lib/here";
import { distanceM, vendorStats, walkDirectionsUrl, walkStats } from "@/lib/derive";
import { RowCard } from "../StallCards";
import { Avatar, TierBadge } from "../ui";

const LeafletMap = dynamic(() => import("../LeafletMap"), { ssr: false, loading: () => <div className="h-full w-full animate-pulse bg-line/50" /> });

export function WalkScreen() {
  use(browser("Walks you create are saved on this device."));
  const params = useSearchParams();
  const db = useDB();
  const here = useHere();
  const walk = db.walks.find((w) => w.id === params.get("id")) ?? db.walks[0];
  const st = useMemo(() => walkStats(db, walk.stops), [db, walk]);
  const by = db.people.get(walk.by);
  const mid = st.vendors.length
    ? { lat: st.vendors.reduce((a, v) => a + v.lat, 0) / st.vendors.length, lng: st.vendors.reduce((a, v) => a + v.lng, 0) / st.vendors.length }
    : here;
  const dark = walk.color.includes("leaf") || walk.color.includes("chilli");

  return (
    <div className="pb-32">
      <div className="px-5 pb-5 pt-[max(16px,env(safe-area-inset-top))]" style={{ background: walk.color }}>
        <Link href="/" aria-label="Back" className="press flex h-11 w-11 items-center justify-center rounded-full bg-cream shadow">
          <ArrowLeft size={22} />
        </Link>
        <p className={`mt-5 flex items-center gap-1.5 text-[13px] font-bold uppercase tracking-wide ${dark ? "text-lime" : "text-ink/70"}`}>
          <Footprints size={15} /> Food walk
        </p>
        <h1 className={`display mt-1 text-[42px] ${dark ? "text-cream" : "text-ink"}`}>{walk.title}</h1>
        <p className={`mt-2 text-[15px] ${dark ? "text-cream/90" : "text-ink/80"}`}>{walk.blurb}</p>
        {by && (
          <div className="mt-3 flex w-fit items-center gap-2 rounded-full bg-cream py-1 pl-1 pr-3">
            <Avatar p={by} size={26} />
            <span className="text-[13px] font-bold">{by.id === db.me.id ? "Made by you" : `By ${by.name}`}</span>
            <TierBadge tier={by.tier} />
          </div>
        )}
      </div>

      <div className="mx-5 mt-4 grid grid-cols-4 gap-2 text-center">
        {[
          [st.vendors.length, "stops"],
          [`₹${st.cost}`, "approx."],
          [`${st.mins}`, "mins"],
          [st.km.toFixed(1), "km"],
        ].map(([n, l]) => (
          <div key={l} className="rounded-2xl bg-paper py-2.5 ring-1 ring-line">
            <p className="display text-[24px] text-chilli">{n}</p>
            <p className="text-[11px] font-semibold text-muted">{l}</p>
          </div>
        ))}
      </div>

      <div className="relative z-0 mx-5 mt-4 h-[260px] overflow-hidden rounded-[26px] ring-1 ring-line">
        <LeafletMap
          center={mid}
          zoom={16}
          route={st.vendors}
          fit={st.vendors}
          pins={st.vendors.map((v, i) => ({ id: v.id, lat: v.lat, lng: v.lng, photo: v.photo, tone: vendorStats(db, v).status.kind, label: String(i + 1) }))}
        />
      </div>

      <h2 className="display mx-5 mt-6 text-[26px]">The route</h2>
      <div className="mt-3 space-y-2.5 px-5">
        {st.vendors.map((v, i) => (
          <RowCard key={v.id} r={{ v, s: vendorStats(db, v), dist: distanceM(here, v) }} rank={i + 1} note={`Order: ${v.dishes[0].name} · ₹${v.dishes[0].price}`} />
        ))}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-[430px] bg-gradient-to-t from-cream via-cream to-transparent px-5 pb-[max(16px,env(safe-area-inset-bottom))] pt-6 lg:absolute">
        <a href={walkDirectionsUrl(st.vendors)} target="_blank" rel="noreferrer" className="press flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-chilli text-[18px] font-bold text-white shadow-xl">
          <Footprints size={20} /> Start the walk
        </a>
      </div>
    </div>
  );
}
