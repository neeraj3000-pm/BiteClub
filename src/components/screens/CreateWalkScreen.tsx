"use client";
import { use, useMemo, useState } from "react";
import { browser } from "react-dom";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, List, Lock, Map as MapIcon, X } from "lucide-react";
import { TIERS, points, saveWalk, unlockDemoCred, useDB } from "@/lib/store";
import { AREA_LIST, useHere } from "@/lib/here";
import { AREAS, type Area } from "@/lib/seed";
import { distanceM, ranked, walkStats } from "@/lib/derive";
import { toast } from "../Toast";
import { thumb } from "@/lib/photo";

const LeafletMap = dynamic(() => import("../LeafletMap"), { ssr: false, loading: () => <div className="h-full w-full animate-pulse bg-line/50" /> });

const MAX_STOPS = 6;
const COLORS = ["var(--chilli)", "var(--leaf)", "var(--lime)", "var(--sky)", "var(--turmeric)", "var(--pink)"];

export function CreateWalkScreen() {
  use(browser("Walks are saved on this device."));
  const db = useDB();
  const here = useHere();
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [blurb, setBlurb] = useState("");
  const [stops, setStops] = useState<string[]>([]);
  const [color, setColor] = useState(COLORS[0]);
  // Pick stalls on a map of any area, or from a list near wherever the map is pointing.
  const [mode, setMode] = useState<"map" | "list">("map");
  const [area, setArea] = useState<Area | null>(null);
  const [view, setView] = useState({ lat: here.lat, lng: here.lng }); // where the map is sent (area chips)
  const [center, setCenter] = useState({ lat: here.lat, lng: here.lng }); // where the map is now (after dragging)
  const all = useMemo(() => ranked(db, here), [db, here]);
  const nearCenter = useMemo(() => [...all].sort((a, b) => distanceM(center, a.v) - distanceM(center, b.v)), [all, center]);
  const st = walkStats(db, stops);
  const cred = db.me.tier === "streetcred" || db.me.tier === "legend";
  const need = TIERS.find((t) => t.id === "streetcred")!.min;

  if (!cred)
    return (
      <div className="flex min-h-dvh flex-col px-5 pb-10 pt-[max(18px,env(safe-area-inset-top))]">
        <Link href="/me" aria-label="Back" className="press flex h-11 w-11 items-center justify-center rounded-full bg-paper ring-1 ring-line">
          <ArrowLeft size={22} />
        </Link>
        <div className="mt-10 flex h-20 w-20 items-center justify-center rounded-full bg-ink text-lime">
          <Lock size={34} />
        </div>
        <h1 className="display mt-5 text-[40px]">
          Food walks are a <span className="text-chilli">Street Cred</span> thing
        </h1>
        <p className="mt-3 text-[15.5px] leading-relaxed text-muted">
          Anyone can follow a walk. Making one is earned: you need {need} points from rating, checking in and adding stalls. You have {points(db.saved)}. That way
          the walks people follow come from people who actually eat on these streets.
        </p>
        <Link href="/map?open=1" className="press mt-6 flex min-h-14 items-center justify-center rounded-full bg-chilli text-[17px] font-bold text-white">
          Go earn some cred
        </Link>
        <button onClick={unlockDemoCred} className="mt-4 rounded-2xl border-2 border-dashed border-line p-3 text-[14px] font-semibold text-muted">
          Reviewer shortcut: unlock Street Cred for this demo
        </button>
      </div>
    );

  function toggle(id: string) {
    if (stops.includes(id)) return setStops(stops.filter((x) => x !== id));
    if (stops.length >= MAX_STOPS) return toast(`That's ${MAX_STOPS} stops already. Remove one to add another.`);
    setStops([...stops, id]);
  }

  function goTo(a: Area) {
    setArea(a);
    setView({ ...AREAS[a] });
  }

  function save() {
    const id = saveWalk({ title: title.trim(), blurb: blurb.trim() || "A walk by a Bite Club regular.", stops, color });
    toast("Your walk is live. People can follow it now 🚶");
    router.replace(`/walk?id=${id}`);
  }

  const valid = title.trim().length >= 3 && stops.length >= 2;

  return (
    <div className="px-5 pb-36 pt-[max(18px,env(safe-area-inset-top))]">
      <Link href="/me" aria-label="Back" className="press flex h-11 w-11 items-center justify-center rounded-full bg-paper ring-1 ring-line">
        <ArrowLeft size={22} />
      </Link>
      <h1 className="display mt-5 text-[40px]">
        Make a <span className="text-chilli">food walk</span>
      </h1>
      <p className="mt-1 text-[14px] text-muted">Pick 2 to 6 stalls from any area, in the order you&apos;d eat them.</p>

      <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Name it, e.g. Sunday Chaat Crawl" className="input mt-5 font-semibold" maxLength={40} />
      <input value={blurb} onChange={(e) => setBlurb(e.target.value)} placeholder="One line: when to go, what to expect" className="input mt-2" maxLength={120} />
      <div className="mt-3 flex gap-2">
        {COLORS.map((c) => (
          <button key={c} onClick={() => setColor(c)} aria-label="Card colour" className={`h-9 w-9 rounded-full ring-offset-2 ring-offset-cream ${color === c ? "ring-2 ring-ink" : ""}`} style={{ background: c }} />
        ))}
      </div>

      {/* Your stops, in order */}
      <p className="mb-2 mt-6 text-[14px] font-bold">
        Your stops <span className="font-medium text-muted">· {stops.length}/{MAX_STOPS}</span>
      </p>
      {stops.length ? (
        <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1">
          {st.vendors.map((v, i) => (
            <span key={v.id} className="flex shrink-0 items-center gap-1.5 rounded-full bg-ink py-1 pl-1 pr-1.5 text-[13px] font-bold text-cream">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-lime text-[12px] text-leaf">{i + 1}</span>
              <span className="max-w-[140px] truncate">{v.name}</span>
              <button onClick={() => toggle(v.id)} aria-label={`Remove ${v.name}`} className="flex h-6 w-6 items-center justify-center rounded-full text-cream/70">
                <X size={14} />
              </button>
            </span>
          ))}
        </div>
      ) : (
        <p className="text-[13px] text-muted">None yet. Tap stalls on the map or in the list, in the order you&apos;d eat.</p>
      )}

      {/* Map or list */}
      <div className="mt-5 flex items-center justify-between">
        <p className="text-[14px] font-bold">Pick stalls</p>
        <div className="flex rounded-full bg-paper p-1 ring-1 ring-line">
          {(
            [
              ["map", "Map", MapIcon],
              ["list", "List", List],
            ] as const
          ).map(([m, label, Icon]) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              aria-pressed={mode === m}
              className={`flex min-h-9 items-center gap-1 rounded-full px-3 text-[13px] font-bold ${mode === m ? "bg-ink text-cream" : "text-muted"}`}
            >
              <Icon size={14} /> {label}
            </button>
          ))}
        </div>
      </div>

      <div className="no-scrollbar -mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1">
        {AREA_LIST.map((a) => (
          <button
            key={a}
            onClick={() => goTo(a)}
            className={`press min-h-9 shrink-0 rounded-full px-3 text-[13px] font-semibold ring-2 ${area === a ? "bg-ink text-cream ring-ink" : "bg-paper ring-line"}`}
          >
            {a}
          </button>
        ))}
      </div>

      {mode === "map" ? (
        <>
          <div className="relative z-0 mt-3 h-[360px] overflow-hidden rounded-[26px] ring-1 ring-line">
            <LeafletMap
              center={view}
              zoom={16}
              onMove={setCenter}
              onSelect={toggle}
              route={st.vendors}
              pins={all.map(({ v, s }) => {
                const i = stops.indexOf(v.id);
                return { id: v.id, lat: v.lat, lng: v.lng, photo: v.photo, tone: s.status.kind, label: i >= 0 ? String(i + 1) : undefined };
              })}
            />
          </div>
          <p className="mt-2 text-[12.5px] text-muted">Drag or zoom to any area. Tap a pin to add it as the next stop; tap again to remove it.</p>
        </>
      ) : (
        <div className="mt-3 space-y-2">
          {nearCenter.slice(0, 18).map(({ v }) => {
            const idx = stops.indexOf(v.id);
            return (
              <button
                key={v.id}
                onClick={() => toggle(v.id)}
                className={`press flex w-full items-center gap-3 rounded-2xl p-2 text-left ring-2 ${idx >= 0 ? "bg-ink text-cream ring-ink" : "bg-paper ring-line"}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={thumb(v.photo)} alt="" loading="lazy" className="h-12 w-12 rounded-xl object-cover" />
                <span className="flex-1">
                  <span className="block text-[14.5px] font-bold leading-tight">{v.name}</span>
                  <span className={`block text-[12px] ${idx >= 0 ? "text-cream/70" : "text-muted"}`}>
                    {v.dishes[0].name} · {v.area}
                  </span>
                </span>
                <span className={`flex h-8 w-8 items-center justify-center rounded-full text-[14px] font-bold ${idx >= 0 ? "bg-lime text-leaf" : "bg-cream ring-1 ring-line"}`}>
                  {idx >= 0 ? idx + 1 : <Check size={14} className="opacity-30" />}
                </span>
              </button>
            );
          })}
        </div>
      )}

      <div className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-[430px] border-t border-line bg-cream px-5 pb-[max(16px,env(safe-area-inset-bottom))] pt-3 lg:absolute">
        {stops.length > 0 && (
          <p className="mb-2 text-center text-[13px] font-semibold text-muted">
            {stops.length} stops · ~₹{st.cost} · ~{st.mins} min · {st.km.toFixed(1)} km
          </p>
        )}
        <button disabled={!valid} onClick={save} className="press min-h-14 w-full rounded-full bg-chilli text-[18px] font-bold text-white shadow-xl disabled:bg-line disabled:text-muted disabled:shadow-none">
          {valid ? "Publish the walk" : "Name it and pick 2+ stalls"}
        </button>
      </div>
    </div>
  );
}
