"use client";
import { use, useMemo, useState } from "react";
import { browser } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Lock } from "lucide-react";
import { TIERS, points, saveWalk, unlockDemoCred, useDB } from "@/lib/store";
import { useHere } from "@/lib/here";
import { ranked, walkStats } from "@/lib/derive";
import { toast } from "../Toast";
import { thumb } from "@/lib/photo";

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
  const all = useMemo(() => [...ranked(db, here)].sort((a, b) => a.dist - b.dist), [db, here]);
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
      <p className="mt-1 text-[14px] text-muted">Pick stalls in the order you&apos;d eat them. 2 to 6 stops.</p>

      <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Name it, e.g. Sunday Chaat Crawl" className="input mt-5 font-semibold" maxLength={40} />
      <input value={blurb} onChange={(e) => setBlurb(e.target.value)} placeholder="One line: when to go, what to expect" className="input mt-2" maxLength={120} />
      <div className="mt-3 flex gap-2">
        {COLORS.map((c) => (
          <button key={c} onClick={() => setColor(c)} aria-label="Card colour" className={`h-9 w-9 rounded-full ring-offset-2 ring-offset-cream ${color === c ? "ring-2 ring-ink" : ""}`} style={{ background: c }} />
        ))}
      </div>

      <p className="mb-2 mt-6 text-[14px] font-bold">Stalls near you</p>
      <div className="space-y-2">
        {all.slice(0, 18).map(({ v }) => {
          const idx = stops.indexOf(v.id);
          return (
            <button
              key={v.id}
              onClick={() => setStops(idx >= 0 ? stops.filter((x) => x !== v.id) : stops.length < 6 ? [...stops, v.id] : stops)}
              className={`press flex w-full items-center gap-3 rounded-2xl p-2 text-left ring-2 ${idx >= 0 ? "bg-ink text-cream ring-ink" : "bg-paper ring-line"}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={thumb(v.photo)} alt="" loading="lazy" className="h-12 w-12 rounded-xl object-cover" />
              <span className="flex-1">
                <span className="block text-[14.5px] font-bold leading-tight">{v.name}</span>
                <span className={`block text-[12px] ${idx >= 0 ? "text-cream/70" : "text-muted"}`}>{v.dishes[0].name}</span>
              </span>
              <span className={`flex h-8 w-8 items-center justify-center rounded-full text-[14px] font-bold ${idx >= 0 ? "bg-lime text-leaf" : "bg-cream ring-1 ring-line"}`}>
                {idx >= 0 ? idx + 1 : <Check size={14} className="opacity-30" />}
              </span>
            </button>
          );
        })}
      </div>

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
