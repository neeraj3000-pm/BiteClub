"use client";
import { use, useCallback, useMemo, useState } from "react";
import { browser } from "react-dom";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Bell, Bike, Camera, Clapperboard, MapPin, Navigation, QrCode, Share2, Users } from "lucide-react";
import { logVisit, spotOpen, useDB } from "@/lib/store";
import { askNotifyPermission } from "../NudgeWatcher";
import { useHere } from "@/lib/here";
import { dishChampions, distanceM, fmtHour, ranked, ratingsFor, timeAgo, vendorStats, walkText } from "@/lib/derive";
import type { Rush } from "@/lib/types";
import { Avatar, HygieneBadge, RUSH, Stars, StatusPill, Sticker, TierBadge } from "../ui";
import { RateSheet } from "../RateSheet";
import { toast } from "../Toast";
import { thumb } from "@/lib/photo";

const CUE_LABEL = { covered: "🫙 Food kept covered", water: "💧 Filtered water", gloves: "🧤 Gloves", bin: "🗑️ Has a bin" } as const;
const SEATING = { standing: "🧍 Standing only", stools: "🪑 A few stools", seating: "🍽️ Proper seating" } as const;

export function StallScreen() {
  use(browser("Reads saved ratings from this device."));
  const params = useSearchParams();
  // Keyed by the URL so moving between stalls starts each page fresh.
  const src = params.get("src");
  return <Stall key={params.toString()} id={params.get("id") ?? ""} src={src} autoRate={src === "qr" || src === "nudge" || params.get("rate") === "1"} />;
}

function Stall({ id, src, autoRate }: { id: string; src: string | null; autoRate: boolean }) {
  const fromQR = src === "qr";
  const db = useDB();
  const here = useHere();
  const router = useRouter();
  const v = db.vendors.find((x) => x.id === id);
  const [rating, setRating] = useState(autoRate);
  const [spotting, setSpotting] = useState(false);
  const closeSheet = useCallback(() => setRating(false), []);

  const s = useMemo(() => (v ? vendorStats(db, v) : null), [db, v]);
  const champs = useMemo(() => dishChampions(ranked(db, here)), [db, here]);

  if (!v || !s) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center p-8 text-center">
        <p className="display text-[40px]">This stall moved.</p>
        <p className="mt-2 text-muted">Classic street food behaviour. It might be on the map under a new pin.</p>
        <Link href="/" className="press mt-6 rounded-full bg-chilli px-6 py-3 font-bold text-white">
          Back home
        </Link>
      </div>
    );
  }

  const mine = db.ratings.find((r) => r.vendorId === v.id && r.by === db.me.id);
  const ratings = [...ratingsFor(db, v.id)].sort((a, b) => b.createdAt - a.createdAt);
  const dist = distanceM(here, v);
  const story = v.story ? { ...v.story, person: db.people.get(v.story.by) } : null;

  const visit = db.visits.filter((x) => x.vendorId === v.id).sort((a, b) => b.at - a.at)[0];
  const sheetContext =
    src === "qr"
      ? "📷 You scanned this stall's sticker. No install needed."
      : src === "nudge" && visit
        ? `🔔 You were here ${Math.max(1, Math.round((db.now - visit.at) / 60000))} min ago`
        : undefined;
  const photos = ratings.filter((r, i, a) => r.photo && a.findIndex((x) => x.photo === r.photo) === i).slice(0, 8);

  async function spot(rush?: Rush) {
    spotOpen(v!.id, rush);
    setSpotting(false);
    navigator.vibrate?.(30);
    toast(mine ? "Thanks! Everyone now knows it's open 🙌" : "Thanks! Enjoy. We'll ask how it was after you eat 🔔");
    await askNotifyPermission();
  }

  async function directions() {
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${v!.lat},${v!.lng}&travelmode=walking`, "_blank");
    logVisit(v!.id, "directions");
    await askNotifyPermission();
  }

  async function simulateVisit() {
    await askNotifyPermission();
    logVisit(v!.id, "demo");
    toast("Visit logged. Switch apps or wait: we'll ask how it was in 15 seconds.");
  }

  async function share() {
    const url = `${location.origin}/stall?id=${v!.id}`;
    try {
      if (navigator.share) await navigator.share({ title: v!.name, text: `${v!.name} on Bite Club`, url });
      else {
        await navigator.clipboard.writeText(url);
        toast("Link copied. Send it to the group chat.");
      }
    } catch {}
  }

  return (
    <div className="pb-32">
      {/* Hero */}
      <div className="relative">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={v.photo} alt={v.name} fetchPriority="high" className="h-[300px] w-full object-cover" />
        <div className="absolute inset-x-0 top-0 flex justify-between p-4 pt-[max(16px,env(safe-area-inset-top))]">
          <button onClick={() => (history.length > 1 ? router.back() : router.push("/"))} aria-label="Back" className="press flex h-11 w-11 items-center justify-center rounded-full bg-cream/95 shadow">
            <ArrowLeft size={22} />
          </button>
          <button onClick={share} aria-label="Share" className="press flex h-11 w-11 items-center justify-center rounded-full bg-cream/95 shadow">
            <Share2 size={20} />
          </button>
        </div>
        {v.since && (
          <Sticker className="absolute -bottom-9 right-5 h-[84px] w-[84px] rotate-12 bg-lime text-[15px] text-leaf ring-4 ring-cream">
            Since
            <br />
            <span className="text-[26px]">{v.since}</span>
          </Sticker>
        )}
      </div>

      {fromQR && (
        <div className={`relative mx-4 rounded-2xl bg-ink p-3 text-sm text-cream shadow-lg ${v.since ? "mr-28 mt-3" : "-mt-6"}`}>
          <QrCode size={16} className="mr-1.5 inline" />
          You scanned the Bite Club sticker at this stall. No app install needed. Rate it in 10 seconds.
        </div>
      )}

      <div className="px-5 pt-5">
        <p className="text-[13px] font-bold uppercase tracking-wide text-chilli-dark">{v.area}</p>
        <h1 className="display mt-1 pr-20 text-[40px]">{v.name}</h1>
        <p className="mt-2 flex items-start gap-1.5 text-[14px] text-muted">
          <MapPin size={16} className="mt-0.5 shrink-0" />
          <span>
            {v.landmark} · <b className="text-ink">{walkText(dist)}</b>
          </span>
        </p>
        <button onClick={directions} className="press mt-3 inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-4 text-[14px] font-bold text-cream">
          <Navigation size={16} /> Take me there
        </button>

        {/* Open aa? */}
        <div className="mt-5 rounded-[24px] bg-paper p-4 ring-1 ring-line">
          <div className="flex items-center justify-between gap-2">
            <StatusPill s={s} />
            <span className="text-[12px] text-muted">
              Usually {fmtHour(v.opens)}–{fmtHour(v.closes)}
            </span>
          </div>
          {s.rush && (
            <div className="mt-3 flex items-center gap-3">
              <div className="flex items-end gap-1" aria-hidden>
                {[1, 2, 3].map((b) => (
                  <span key={b} className={`w-2.5 rounded-sm ${b <= RUSH[s.rush!].bars ? "bg-chilli" : "bg-line"}`} style={{ height: 6 + b * 6 }} />
                ))}
              </div>
              <p className="text-[14px]">
                <b>{RUSH[s.rush].label}</b> <span className="text-muted">· {RUSH[s.rush].note}</span>
              </p>
            </div>
          )}
          {spotting ? (
            <div className="mt-3">
              <p className="mb-2 text-[13px] font-semibold text-muted">Nice. How busy is it?</p>
              <div className="grid grid-cols-3 gap-2">
                {(Object.keys(RUSH) as Rush[]).map((r) => (
                  <button key={r} onClick={() => spot(r)} className="press min-h-11 rounded-full bg-cream font-semibold ring-2 ring-line">
                    {RUSH[r].label}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <button onClick={() => setSpotting(true)} className="press mt-3 min-h-12 w-full rounded-full bg-leaf font-bold text-lime">
              Open aa? I&apos;m here and it&apos;s open ✋
            </button>
          )}
        </div>

        {/* Score */}
        <div className="mt-4 grid grid-cols-[auto_1fr] items-center gap-4 rounded-[24px] bg-chilli p-4 text-white">
          <p className="display text-[56px] leading-none">{s.count ? s.avg.toFixed(1) : "New"}</p>
          <div>
            <div className="[&_svg]:!fill-white">
              <Stars value={s.avg} size={16} />
            </div>
            <p className="mt-1 text-[14px] font-semibold">{s.count} ratings</p>
            {s.credCount > 0 && (
              <p className="text-[12.5px] text-white/85">
                incl. {s.credCount} from Street Cred members, whose ratings count double
              </p>
            )}
          </div>
        </div>

        {/* Community photos */}
        {photos.length > 0 && (
          <div className="mt-4">
            <p className="mb-2 flex items-center gap-1.5 text-[13px] font-bold uppercase tracking-wide text-muted">
              <Camera size={14} /> Photos from the community · {photos.length}
            </p>
            <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5">
              {photos.map((r) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={r.id} src={thumb(r.photo!)} alt="" loading="lazy" className="h-24 w-24 shrink-0 rounded-2xl object-cover ring-2 ring-paper" />
              ))}
            </div>
          </div>
        )}

        {/* Hygiene + practical */}
        <div className="mt-4 rounded-[24px] bg-paper p-4 ring-1 ring-line">
          <div className="flex items-center justify-between">
            <h2 className="display text-[22px]">Can I eat here?</h2>
            <HygieneBadge s={s} compact />
          </div>
          {s.hygiene.total > 0 && (
            <>
              <div className="mt-3 flex h-3 overflow-hidden rounded-full">
                <span className="bg-leaf" style={{ width: `${(s.hygiene.clean / s.hygiene.total) * 100}%` }} />
                <span className="bg-turmeric" style={{ width: `${(s.hygiene.okay / s.hygiene.total) * 100}%` }} />
                <span className="bg-[#c4321b]" style={{ width: `${(s.hygiene.skip / s.hygiene.total) * 100}%` }} />
              </div>
              <p className="mt-1.5 text-[12px] text-muted">
                {s.hygiene.clean} said clean · {s.hygiene.okay} okay · {s.hygiene.skip} skip
              </p>
            </>
          )}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {v.cues.map((c) => (
              <span key={c} className="rounded-full bg-leaf-soft px-2.5 py-1 text-[12.5px] font-semibold text-leaf">
                {CUE_LABEL[c]}
              </span>
            ))}
            <span className="rounded-full bg-cream px-2.5 py-1 text-[12.5px] font-semibold ring-1 ring-line">{SEATING[v.seating]}</span>
            {v.scooterParking && (
              <span className="inline-flex items-center gap-1 rounded-full bg-cream px-2.5 py-1 text-[12.5px] font-semibold ring-1 ring-line">
                <Bike size={14} /> Easy scooter parking
              </span>
            )}
          </div>
        </div>

        {/* Dishes */}
        <h2 className="display mt-7 text-[26px]">What to order</h2>
        <div className="mt-3 space-y-2">
          {[...s.dishes]
            .sort((a, b) => b.avg - a.avg)
            .map((d) => {
              const champ = champs.get(d.id);
              return (
                <div key={d.id} className="flex items-center justify-between gap-3 rounded-2xl bg-paper px-4 py-3 ring-1 ring-line">
                  <div className="min-w-0">
                    <p className="font-bold">{d.name}</p>
                    {champ && <p className="mt-0.5 inline-block rounded-full bg-lime px-2 py-px text-[11px] font-bold text-leaf">{champ}</p>}
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-bold">₹{d.price}</p>
                    <p className="text-[12px] text-muted">{d.count ? `★ ${d.avg.toFixed(1)} · ${d.count}` : "Not rated yet"}</p>
                  </div>
                </div>
              );
            })}
        </div>

        {/* Story */}
        {story && (
          <div className="relative mt-7 rounded-[28px] bg-leaf p-5 text-cream">
            <span className="display absolute -top-4 left-5 rounded-full bg-lime px-3 py-1 text-[15px] text-leaf">The story</span>
            <p className="mt-2 text-[16px] leading-relaxed">“{story.text}”</p>
            {story.person && (
              <div className="mt-4 flex items-center gap-2">
                <Avatar p={story.person} size={28} />
                <p className="text-[13px]">
                  by <b>{story.person.name}</b>
                </p>
                <TierBadge tier={story.person.tier} />
              </div>
            )}
          </div>
        )}

        {/* Reels */}
        {!!v.reels && (
          <a
            href="https://www.instagram.com/explore/tags/bangalorestreetfood/"
            target="_blank"
            rel="noreferrer"
            className="press mt-4 flex items-center gap-3 rounded-2xl bg-gradient-to-r from-[#ffd36b] via-[#ff6a3d] to-[#c13584] p-[2px]"
          >
            <span className="flex w-full items-center gap-3 rounded-[14px] bg-paper px-4 py-3">
              <Clapperboard size={20} />
              <span className="flex-1 text-[14px] font-semibold">Seen in {v.reels} Instagram reels</span>
              <span className="text-[13px] text-muted">Watch ↗</span>
            </span>
          </a>
        )}

        {/* Recent ratings */}
        <h2 className="display mt-7 flex items-center gap-2 text-[26px]">
          <Users size={22} /> Recent ratings
        </h2>
        <div className="mt-3 space-y-2">
          {ratings.slice(0, 6).map((r) => {
            const p = db.people.get(r.by);
            const dish = v.dishes.find((d) => d.id === r.dishId);
            return (
              <div key={r.id} className={`rounded-2xl px-4 py-3 ring-1 ${r.by === db.me.id ? "bg-lime/40 ring-lime" : "bg-paper ring-line"}`}>
                <div className="flex items-center gap-2">
                  {p && <Avatar p={p} size={30} />}
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1.5 text-[14px] font-bold">
                      {r.by === db.me.id ? "You" : p?.name} {p && <TierBadge tier={p.tier} />}
                    </p>
                    <p className="text-[12px] text-muted">{timeAgo(db.now, r.createdAt)}</p>
                  </div>
                  <Stars value={r.stars} size={13} />
                </div>
                {r.photo && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={thumb(r.photo)} alt="" loading="lazy" className="mt-2 h-28 w-28 rounded-xl object-cover" />
                )}
                {(dish || r.hygiene || (r.tags?.length ?? 0) > 0) && (
                  <div className="mt-2 flex flex-wrap gap-1.5 text-[12px]">
                    {dish && <span className="rounded-full bg-cream px-2 py-0.5 font-semibold ring-1 ring-line">{dish.name}</span>}
                    {r.hygiene && (
                      <span className="rounded-full bg-cream px-2 py-0.5 font-semibold ring-1 ring-line">
                        {r.hygiene === "clean" ? "✨ Clean" : r.hygiene === "okay" ? "👌 Okay" : "⚠️ Skip"}
                      </span>
                    )}
                    {r.tags?.map((t) => (
                      <span key={t} className="rounded-full bg-cream px-2 py-0.5 ring-1 ring-line">
                        {t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-7 rounded-[22px] border-2 border-dashed border-line p-4">
          <p className="text-[12px] font-bold uppercase tracking-wide text-muted">Prototype demo controls</p>
          <button onClick={simulateVisit} className="mt-2 flex w-full items-center gap-2 text-left text-[14px] font-semibold underline underline-offset-2">
            <Bell size={15} className="shrink-0" /> Simulate a visit: get the “How was it?” nudge in 15 sec
          </button>
          <Link href={`/stall?id=${v.id}&src=qr`} className="mt-2 flex items-center gap-2 text-[14px] font-semibold underline underline-offset-2">
            <QrCode size={15} className="shrink-0" /> Open as if you scanned the stall&apos;s QR sticker
          </Link>
        </div>
      </div>

      {/* Sticky CTA */}
      <div className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-[430px] bg-gradient-to-t from-cream via-cream to-transparent px-5 pb-[max(16px,env(safe-area-inset-bottom))] pt-6 lg:absolute">
        <button onClick={() => setRating(true)} className="press min-h-14 w-full rounded-full bg-chilli text-[18px] font-bold text-white shadow-xl">
          {mine ? `You rated it ${mine.stars}★ · Update` : "Rate this stall · 10 sec"}
        </button>
      </div>

      {rating && <RateSheet vendor={v} onClose={closeSheet} existing={mine?.stars} context={sheetContext} atStall={fromQR} />}
    </div>
  );
}

