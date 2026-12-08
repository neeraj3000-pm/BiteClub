"use client";
import { use, useMemo, useRef, useState } from "react";
import { browser } from "react-dom";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { LocateFixed } from "lucide-react";
import { useDB } from "@/lib/store";
import { locateMe, useHere } from "@/lib/here";
import { ranked } from "@/lib/derive";
import { MiniCard } from "../StallCards";
import { BottomNav } from "../BottomNav";
import { toast } from "../Toast";

const LeafletMap = dynamic(() => import("../LeafletMap"), { ssr: false, loading: () => <div className="h-full w-full animate-pulse bg-line/50" /> });

type Filter = "open" | "clean" | "cheap";
const FILTERS: { id: Filter; label: string }[] = [
  { id: "open", label: "🟢 Open now" },
  { id: "clean", label: "✨ Clean" },
  { id: "cheap", label: "₹ Under 100" },
];

export function MapScreen() {
  use(browser("Map and saved data live in the browser."));
  const db = useDB();
  const here = useHere();
  const params = useSearchParams();
  const [filters, setFilters] = useState<Set<Filter>>(() => new Set(params.get("open") ? ["open"] : []));
  const [selected, setSelected] = useState<string>();
  const [center, setCenter] = useState({ lat: here.lat, lng: here.lng });
  const strip = useRef<HTMLDivElement>(null);

  const all = useMemo(() => ranked(db, here), [db, here]);
  const shown = all
    .filter((r) => !filters.has("open") || r.s.status.kind !== "closed")
    .filter((r) => !filters.has("clean") || r.s.hygiene.tone === "clean")
    .filter((r) => !filters.has("cheap") || r.s.minPrice < 100)
    .sort((a, b) => a.dist - b.dist);

  function toggle(f: Filter) {
    const n = new Set(filters);
    if (n.has(f)) n.delete(f);
    else n.add(f);
    setFilters(n);
  }

  function select(id: string) {
    setSelected(id);
    const v = all.find((r) => r.v.id === id)?.v;
    if (v) setCenter({ lat: v.lat, lng: v.lng });
    const idx = shown.findIndex((r) => r.v.id === id);
    const el = strip.current?.children[idx] as HTMLElement | undefined;
    el?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }

  async function gps() {
    try {
      const h = await locateMe();
      setCenter({ lat: h.lat, lng: h.lng });
      const near = all.some((r) => r.dist < 5000);
      if (!near) toast("You're outside the pilot area. Showing the Jayanagar pilot area 🙂");
    } catch {
      toast("Couldn't get your location. Showing Jayanagar 3rd Block.");
    }
  }

  return (
    <div className="relative h-dvh overflow-hidden lg:h-full">
      <div className="absolute inset-0 z-0">
        <LeafletMap
          center={center}
          zoom={16}
          pins={shown.map((r) => ({ id: r.v.id, lat: r.v.lat, lng: r.v.lng, photo: r.v.photo, tone: r.s.status.kind }))}
          selected={selected}
          onSelect={select}
          you={here.gps ? here : undefined}
        />
      </div>

      {/* Filters */}
      <div className="absolute inset-x-0 top-0 z-10 px-4 pt-[max(14px,env(safe-area-inset-top))]">
        <div className="flex items-center gap-2">
          <h1 className="display rounded-xl bg-chilli px-2.5 py-1 text-[20px] text-lime shadow">Map</h1>
          <div className="no-scrollbar flex flex-1 gap-2 overflow-x-auto">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                onClick={() => toggle(f.id)}
                className={`press min-h-10 shrink-0 rounded-full px-3.5 text-[13.5px] font-bold shadow ${filters.has(f.id) ? "bg-ink text-cream" : "bg-cream text-ink"}`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
        <p className="mt-2 w-fit rounded-full bg-cream/95 px-3 py-1 text-[12px] font-semibold shadow">
          {shown.length} stalls · <span className="text-[#13663a]">● spotted open</span> · <span className="text-[#a37400]">● usually open</span> ·{" "}
          <span className="text-muted">● closed</span>
        </p>
      </div>

      <button onClick={gps} aria-label="Use my location" className="press absolute right-4 top-[118px] z-10 flex h-12 w-12 items-center justify-center rounded-full bg-cream shadow-lg">
        <LocateFixed size={22} />
      </button>

      {/* Card strip */}
      <div className="absolute inset-x-0 bottom-[104px] z-10">
        {shown.length ? (
          <div ref={strip} className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2">
            {shown.map((r) => (
              <div key={r.v.id} className={`snap-center rounded-[26px] transition ${selected === r.v.id ? "ring-4 ring-chilli" : ""}`}>
                <MiniCard r={r} />
              </div>
            ))}
          </div>
        ) : (
          <div className="mx-4 rounded-3xl bg-cream p-4 text-center shadow-lg">
            <p className="font-bold">No stalls match those filters.</p>
            <Link href="/add" className="text-sm font-semibold text-chilli-dark underline">
              Know one? Add it.
            </Link>
          </div>
        )}
      </div>
      <BottomNav />
    </div>
  );
}
