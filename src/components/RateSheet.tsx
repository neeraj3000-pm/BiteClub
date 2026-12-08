"use client";
import { useEffect, useRef, useState } from "react";
import { Camera, Star, X } from "lucide-react";
import { shrinkPhoto } from "@/lib/photo";
import { RATING_POINTS, saveRating, spotOpen } from "@/lib/store";
import { toast } from "./Toast";
import type { Hygiene, Rush, Vendor } from "@/lib/types";

const LABELS = ["", "Never again", "Swalpa adjust maadi", "Paravagilla, okay-okay", "Super, maga", "SAKKATH!"];
const TAGS = ["Spicy 🌶️", "Big portion", "Worth the wait", "Cash only", "Quick service", "Friendly anna"];
const HYGIENE: { id: Hygiene; icon: string; label: string; sub: string }[] = [
  { id: "clean", icon: "✨", label: "Clean", sub: "Would eat daily" },
  { id: "okay", icon: "👌", label: "Okay", sub: "Street normal" },
  { id: "skip", icon: "⚠️", label: "Skip", sub: "Not great" },
];
const RUSH: { id: Rush; label: string }[] = [
  { id: "quiet", label: "Quiet" },
  { id: "busy", label: "Busy" },
  { id: "packed", label: "Packed" },
];

/**
 * The whole rating fits on one screen. Only the stars are required.
 * We quietly record how long it took: a product metric for friction, not a game.
 */
export function RateSheet({
  vendor,
  onClose,
  existing,
  context,
  atStall = false,
}: {
  vendor: Vendor;
  onClose: () => void;
  existing?: number;
  context?: string;
  /** True when we know you're standing at the stall (you scanned its QR sticker). */
  atStall?: boolean;
}) {
  const started = useRef(0);
  const [stars, setStars] = useState(0);
  const [dish, setDish] = useState<string>();
  const [hygiene, setHygiene] = useState<Hygiene>();
  const [rush, setRush] = useState<Rush>();
  const [tags, setTags] = useState<string[]>([]);
  const [photo, setPhoto] = useState<string>();
  const [done, setDone] = useState<{ stars: number; photo: boolean; earned: number } | null>(null);

  useEffect(() => {
    started.current = Date.now();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  function submit() {
    const secs = Math.max(1, (Date.now() - started.current) / 1000);
    const r = { vendorId: vendor.id, stars, dishId: dish, hygiene, tags, photo, secondsToRate: Math.round(secs) };
    saveRating(r);
    // Only count it as "spotted open" when you're clearly there now: you answered the rush
    // question or scanned the stall's sticker. A rating from home after the nudge isn't.
    if (rush || atStall) spotOpen(vendor.id, rush);
    navigator.vibrate?.(40);
    setDone({ stars, photo: !!photo, earned: existing ? 0 : RATING_POINTS(r) + (rush || atStall ? 5 : 0) });
  }

  async function onPhoto(f?: File) {
    if (!f) return;
    try {
      setPhoto(await shrinkPhoto(f));
    } catch {
      toast("Couldn't read that photo. Try another one.");
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center lg:absolute" role="dialog" aria-modal="true" aria-label={`Rate ${vendor.name}`}>
      <button className="fade-in absolute inset-0 bg-ink/50" onClick={onClose} aria-label="Close" />
      <div className="sheet-in relative max-h-[92%] w-full max-w-[430px] overflow-y-auto rounded-t-[32px] bg-cream px-5 pb-[max(20px,env(safe-area-inset-bottom))] pt-3">
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-line" />
        {done ? (
          <Done {...done} name={vendor.name} onClose={onClose} />
        ) : (
          <>
            <div className="flex items-start justify-between gap-3">
              <div>
                {context && <p className="mb-1.5 w-fit rounded-full bg-ink px-2.5 py-1 text-[12px] font-semibold text-cream">{context}</p>}
                <p className="text-sm font-semibold text-muted">{existing ? `You gave this ${existing}★ before. Update it?` : "One tap on the stars is enough. The rest is bonus."}</p>
                <h2 className="display mt-1 text-[30px]">{vendor.name}</h2>
              </div>
              <button onClick={onClose} className="press -mr-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-paper ring-1 ring-line" aria-label="Close">
                <X size={20} />
              </button>
            </div>

            {/* 1. Stars: the only required step */}
            <div className="mt-4 rounded-[24px] bg-paper p-4 ring-1 ring-line">
              <div className="flex justify-between">
                {[1, 2, 3, 4, 5].map((i) => (
                  <button key={i} onClick={() => setStars(i)} className="press flex h-14 w-14 items-center justify-center" aria-label={`${i} star${i > 1 ? "s" : ""}`}>
                    <Star size={44} strokeWidth={1.5} className={i <= stars ? "fill-chilli text-chilli" : "fill-transparent text-line"} />
                  </button>
                ))}
              </div>
              <p className={`display mt-1 text-center text-[22px] ${stars ? "text-chilli" : "text-muted/50"}`}>{stars ? LABELS[stars] : "Tap the stars"}</p>
            </div>

            {/* 2-4: optional, one tap each */}
            <p className="mt-4 text-[13px] font-bold uppercase tracking-wide text-muted">What did you have? <span className="font-medium normal-case tracking-normal">(optional)</span></p>
            <div className="mt-2 flex flex-wrap gap-2">
              {vendor.dishes.map((d) => (
                <Chip key={d.id} on={dish === d.id} onClick={() => setDish(dish === d.id ? undefined : d.id)}>
                  {d.name} · ₹{d.price}
                </Chip>
              ))}
            </div>

            <p className="mt-4 text-[13px] font-bold uppercase tracking-wide text-muted">How clean did it look?</p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {HYGIENE.map((h) => (
                <button
                  key={h.id}
                  onClick={() => setHygiene(hygiene === h.id ? undefined : h.id)}
                  className={`press min-h-[72px] rounded-2xl p-2 text-center ring-2 ${hygiene === h.id ? "bg-leaf text-cream ring-leaf" : "bg-paper ring-line"}`}
                >
                  <span className="block text-2xl">{h.icon}</span>
                  <span className="block text-[14px] font-bold leading-tight">{h.label}</span>
                  <span className={`block text-[11px] ${hygiene === h.id ? "text-cream/80" : "text-muted"}`}>{h.sub}</span>
                </button>
              ))}
            </div>

            <p className="mt-4 text-[13px] font-bold uppercase tracking-wide text-muted">How&apos;s the rush right now?</p>
            <div className="mt-2 flex gap-2">
              {RUSH.map((r) => (
                <Chip key={r.id} on={rush === r.id} onClick={() => setRush(rush === r.id ? undefined : r.id)}>
                  {r.label}
                </Chip>
              ))}
            </div>

            <p className="mt-4 text-[13px] font-bold uppercase tracking-wide text-muted">Got a photo? <span className="font-medium normal-case tracking-normal">(optional, +5 Street Cred)</span></p>
            <label className="press mt-2 flex min-h-[72px] cursor-pointer items-center gap-3 rounded-2xl border-2 border-dashed border-line bg-paper p-2.5">
              {photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={photo} alt="Your photo" className="h-14 w-14 rounded-xl object-cover" />
              ) : (
                <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-cream">
                  <Camera size={22} />
                </span>
              )}
              <span className="text-[14px] font-semibold">{photo ? "Looks tasty. Tap to change" : "Add your photo of the food or stall"}</span>
              <input type="file" accept="image/*" className="sr-only" onChange={(e) => onPhoto(e.target.files?.[0])} />
            </label>

            <p className="mt-4 text-[13px] font-bold uppercase tracking-wide text-muted">Anything to flag?</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {TAGS.map((t) => (
                <Chip key={t} on={tags.includes(t)} onClick={() => setTags(tags.includes(t) ? tags.filter((x) => x !== t) : [...tags, t])}>
                  {t}
                </Chip>
              ))}
            </div>

            <button
              disabled={!stars}
              onClick={submit}
              className="press sticky bottom-0 mt-5 min-h-14 w-full rounded-full bg-chilli text-[18px] font-bold text-white shadow-lg disabled:bg-line disabled:text-muted disabled:shadow-none"
            >
              {stars ? "Stamp it 🔖" : "Pick some stars first"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} className={`press min-h-11 rounded-full px-3.5 text-[14px] font-semibold ring-2 ${on ? "bg-ink text-cream ring-ink" : "bg-paper ring-line"}`}>
      {children}
    </button>
  );
}

function Done({ stars, photo, earned, name, onClose }: { stars: number; photo: boolean; earned: number; name: string; onClose: () => void }) {
  return (
    <div className="flex flex-col items-center pb-4 pt-6 text-center">
      <div className={`thump rounded-2xl border-[5px] px-6 py-3 ${stars >= 4 ? "border-chilli text-chilli" : stars === 3 ? "border-leaf text-leaf" : "border-ink text-ink"}`}>
        <p className="display text-[46px]">{LABELS[stars]}</p>
      </div>
      <p className="mt-7 text-[17px] font-semibold">Stamped on {name}.</p>
      <p className="mt-1 text-sm text-muted">Your rating now helps the next hungry person decide.</p>
      <div className="mt-5 flex gap-2">
        <span className="rounded-full bg-lime px-3 py-1.5 text-[13px] font-bold text-leaf">{earned ? `+${earned} Street Cred` : "Rating updated"}</span>
        {photo && <span className="rounded-full bg-ink px-3 py-1.5 text-[13px] font-bold text-cream">📸 Photo added</span>}
      </div>
      <button onClick={onClose} className="press mt-7 min-h-12 w-full rounded-full bg-ink font-bold text-cream">
        Done
      </button>
    </div>
  );
}
