"use client";
// The post-visit nudge. People rarely rate while eating, so we remember the visit
// and ask later. Shows a phone notification when allowed, else an in-app banner.
import { use, useEffect, useState } from "react";
import { browser } from "react-dom";
import { useRouter } from "next/navigation";
import { Bell, X } from "lucide-react";
import { dismissVisit, logVisit, markNotified, useDB } from "@/lib/store";
import { useHere } from "@/lib/here";
import { distanceM } from "@/lib/derive";
import { toast } from "./Toast";
import { thumb } from "@/lib/photo";

const NEARBY_M = 60;

export function nudgeText(name: string) {
  return { title: `How was ${name}?`, body: "Rate it in 10 seconds. Your rating helps the next hungry person 🌶️" };
}

/** Ask for notification permission in context (when a visit is logged), never on page load. */
export async function askNotifyPermission() {
  if (typeof Notification === "undefined" || Notification.permission !== "default") return;
  try {
    await Notification.requestPermission();
  } catch {}
}

export function NudgeWatcher() {
  use(browser("Reads pending visits from this device."));
  const db = useDB();
  const here = useHere();
  const router = useRouter();
  const [banner, setBanner] = useState<string | null>(null);

  // GPS says you're standing at a stall: log a visit.
  useEffect(() => {
    if (!here.gps) return;
    const near = db.vendors.map((v) => ({ v, d: distanceM(here, v) })).sort((a, b) => a.d - b.d)[0];
    if (near && near.d < NEARBY_M && !db.visits.some((x) => x.vendorId === near.v.id && !x.closed)) {
      logVisit(near.v.id, "nearby");
      toast(`Looks like you're at ${near.v.name}. Enjoy! We'll ask how it was later.`);
    }
    // Only re-check when the position changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [here.lat, here.lng, here.gps]);

  // Fire nudges that are due. Nothing pending means no timer at all.
  useEffect(() => {
    if (!db.visits.some((v) => !v.closed && !v.notified)) return;
    const tick = async () => {
      const due = db.visits.find((v) => !v.closed && !v.notified && v.notifyAt <= Date.now());
      if (!due) return;
      const v = db.vendors.find((x) => x.id === due.vendorId);
      markNotified(due.id);
      if (!v) return;
      const { title, body } = nudgeText(v.name);
      const hidden = document.visibilityState === "hidden";
      if (hidden && typeof Notification !== "undefined" && Notification.permission === "granted" && "serviceWorker" in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg) {
          reg.showNotification(title, { body, icon: "/icon-192.png", badge: "/icon-192.png", tag: due.id, data: { url: `/stall?id=${v.id}&src=nudge` } });
          return;
        }
      }
      setBanner(due.id);
      navigator.vibrate?.([40, 60, 40]);
    };
    tick();
    const t = setInterval(tick, 2000);
    return () => clearInterval(t);
  }, [db]);

  const visit = banner ? db.visits.find((v) => v.id === banner && !v.closed) : undefined;
  const vendor = visit ? db.vendors.find((v) => v.id === visit.vendorId) : undefined;
  if (!visit || !vendor) return null;
  const mins = Math.max(1, Math.round((db.now - visit.at) / 60000));

  return (
    <div className="sheet-in fixed inset-x-0 top-0 z-[90] mx-auto max-w-[430px] p-3 pt-[max(12px,env(safe-area-inset-top))] lg:absolute">
      <div className="flex gap-3 rounded-[22px] bg-ink p-3 text-cream shadow-2xl">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={thumb(vendor.photo)} alt="" className="h-14 w-14 shrink-0 rounded-2xl object-cover" />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-lime">
            <Bell size={12} /> Bite Club · {visit.source === "demo" ? "just now" : `${mins} min after your visit`}
          </p>
          <p className="mt-0.5 text-[15px] font-bold leading-tight">How was {vendor.name}?</p>
          <div className="mt-2 flex gap-2">
            <button
              onClick={() => {
                setBanner(null);
                router.push(`/stall?id=${vendor.id}&src=nudge`);
              }}
              className="press min-h-10 rounded-full bg-chilli px-4 text-[14px] font-bold text-white"
            >
              Rate it
            </button>
            <button
              onClick={() => {
                dismissVisit(visit.id);
                setBanner(null);
              }}
              className="press min-h-10 rounded-full bg-cream/15 px-4 text-[14px] font-semibold"
            >
              Didn&apos;t eat
            </button>
          </div>
        </div>
        <button onClick={() => setBanner(null)} aria-label="Later" className="-mr-1 -mt-1 flex h-9 w-9 items-center justify-center rounded-full text-cream/70">
          <X size={18} />
        </button>
      </div>
    </div>
  );
}
