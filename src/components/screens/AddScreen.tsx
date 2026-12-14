"use client";
import { use, useState } from "react";
import { browser } from "react-dom";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Camera, LocateFixed } from "lucide-react";
import { addVendor, useDB } from "@/lib/store";
import { OutsidePilot, locateMe, useHere } from "@/lib/here";
import { AREAS } from "@/lib/seed";
import { CATEGORIES, distanceM } from "@/lib/derive";
import type { Category, HoursSlot, HygieneCue, Seating } from "@/lib/types";
import { toast } from "../Toast";
import { shrinkPhoto, thumb } from "@/lib/photo";

const LeafletMap = dynamic(() => import("../LeafletMap"), { ssr: false, loading: () => <div className="h-full w-full animate-pulse bg-line/50" /> });

const HOURS: { id: HoursSlot; label: string; o: number; c: number }[] = [
  { id: "morning", label: "☀️ Morning", o: 7, c: 11 },
  { id: "afternoon", label: "🌤️ Afternoon", o: 12, c: 16 },
  { id: "evening", label: "🌆 Evening", o: 16, c: 22 },
  { id: "latenight", label: "🌙 Late night", o: 20, c: 25 },
];
const CUES: { id: HygieneCue; label: string }[] = [
  { id: "covered", label: "🫙 Food covered" },
  { id: "water", label: "💧 Filtered water" },
  { id: "gloves", label: "🧤 Gloves" },
  { id: "bin", label: "🗑️ Bin" },
];
const DUPE_RADIUS_M = 80;

type Step = "pin" | "dupes" | "details";

export function AddScreen() {
  use(browser("Uses the device's location and storage."));
  const db = useDB();
  const here = useHere();
  const router = useRouter();
  const [step, setStep] = useState<Step>("pin");
  const [view, setView] = useState({ lat: here.lat, lng: here.lng });
  const [pin, setPin] = useState({ lat: here.lat, lng: here.lng });

  const [photo, setPhoto] = useState<string>();
  const [name, setName] = useState("");
  const [landmark, setLandmark] = useState("");
  const [cat, setCat] = useState<Category>();
  const [dish, setDish] = useState("");
  const [price, setPrice] = useState("");
  const [hours, setHours] = useState<HoursSlot>("evening");
  const [seating, setSeating] = useState<Seating>("standing");
  const [cues, setCues] = useState<HygieneCue[]>([]);

  const dupes = db.vendors.map((v) => ({ v, d: distanceM(pin, v) })).filter((x) => x.d < DUPE_RADIUS_M).sort((a, b) => a.d - b.d);
  const valid = name.trim().length >= 3 && cat && dish.trim() && Number(price) > 0;

  async function gps() {
    try {
      const h = await locateMe();
      setView({ lat: h.lat, lng: h.lng });
      setPin({ lat: h.lat, lng: h.lng });
    } catch (e) {
      toast(e instanceof OutsidePilot ? "You're outside the pilot area. Drag the map to a stall in Jayanagar instead." : "Couldn't get your location. Drag the map to the stall instead.");
    }
  }

  function confirmPin() {
    setStep(dupes.length ? "dupes" : "details");
  }

  async function onPhoto(f?: File) {
    if (!f) return;
    try {
      setPhoto(await shrinkPhoto(f));
    } catch {
      toast("Couldn't read that photo. Try another one.");
    }
  }

  function submit() {
    if (!valid || !cat) return;
    const h = HOURS.find((x) => x.id === hours)!;
    const area = (Object.keys(AREAS) as (keyof typeof AREAS)[]).reduce((best, a) => (distanceM(pin, AREAS[a]) < distanceM(pin, AREAS[best]) ? a : best));
    const id = addVendor({
      name: name.trim(),
      landmark: landmark.trim() || "No landmark yet",
      area,
      lat: pin.lat,
      lng: pin.lng,
      category: cat,
      photo: photo ?? CATEGORIES.find((c) => c.id === cat)!.photo,
      dishes: [{ id: `d-${Date.now()}`, name: dish.trim(), price: Number(price) }],
      opens: h.o,
      closes: h.c,
      seating,
      scooterParking: false,
      cues,
    });
    navigator.vibrate?.(60);
    toast("It's on the map! Bengaluru owes you one. (+30 Street Cred)");
    router.replace(`/stall?id=${id}&rate=1`);
  }

  if (step === "pin")
    return (
      <div className="relative h-dvh overflow-hidden lg:h-full">
          <div className="absolute inset-0 z-0">
          <LeafletMap center={view} zoom={18} pins={db.vendors.map((v) => ({ id: v.id, lat: v.lat, lng: v.lng, photo: v.photo, tone: "closed" as const }))} onMove={setPin} />
        </div>
        {/* Fixed centre pin: move the map under it */}
        <div className="pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-full">
          <div className="flex flex-col items-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full border-4 border-white bg-chilli text-2xl shadow-xl">🛒</div>
            <div className="h-0 w-0 border-x-[9px] border-t-[12px] border-x-transparent border-t-chilli" />
          </div>
        </div>
        <div className="absolute inset-x-0 top-0 z-10 flex items-start gap-2 px-4 pt-[max(14px,env(safe-area-inset-top))]">
          <Link href="/" aria-label="Back" className="press flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-cream shadow">
            <ArrowLeft size={22} />
          </Link>
          <div className="rounded-2xl bg-cream px-4 py-2.5 shadow">
            <p className="display text-[22px]">Where&apos;s the stall?</p>
            <p className="text-[13px] text-muted">Drag the map until the cart pin sits on it.</p>
          </div>
        </div>
        <button onClick={gps} aria-label="Use my location" className="press absolute right-4 top-[120px] z-10 flex h-12 w-12 items-center justify-center rounded-full bg-cream shadow-lg">
          <LocateFixed size={22} />
        </button>
        <div className="absolute inset-x-0 bottom-0 z-10 px-4 pb-[max(16px,env(safe-area-inset-bottom))]">
          <button onClick={gps} className="press mb-2 min-h-12 w-full rounded-full bg-cream font-bold shadow">
            📍 I&apos;m standing at the stall
          </button>
          <button onClick={confirmPin} className="press min-h-14 w-full rounded-full bg-chilli text-[18px] font-bold text-white shadow-xl">
            This is the spot →
          </button>
        </div>
      </div>
    );

  if (step === "dupes")
    return (
      <div className="min-h-dvh px-5 pb-10 pt-[max(18px,env(safe-area-inset-top))]">
        <button onClick={() => setStep("pin")} aria-label="Back" className="press flex h-11 w-11 items-center justify-center rounded-full bg-paper ring-1 ring-line">
          <ArrowLeft size={22} />
        </button>
        <h1 className="display mt-5 text-[38px]">
          Wait, is it <span className="text-chilli">one of these?</span>
        </h1>
        <p className="mt-2 text-muted">These are already on the map within {DUPE_RADIUS_M} m. Same cart, new name? Rate it instead of adding a copy.</p>
        <div className="mt-5 space-y-2.5">
          {dupes.map(({ v, d }) => (
            <Link key={v.id} href={`/stall?id=${v.id}&rate=1`} className="press flex items-center gap-3 rounded-[22px] bg-paper p-2.5 ring-2 ring-line">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={thumb(v.photo)} alt="" className="h-16 w-16 rounded-2xl object-cover" />
              <div className="flex-1">
                <p className="font-bold">{v.name}</p>
                <p className="text-[13px] text-muted">
                  {Math.round(d)} m away · {v.dishes[0].name}
                </p>
              </div>
              <span className="rounded-full bg-ink px-3 py-1.5 text-[13px] font-bold text-cream">Yes, this</span>
            </Link>
          ))}
        </div>
        <button onClick={() => setStep("details")} className="press mt-6 min-h-14 w-full rounded-full bg-chilli text-[17px] font-bold text-white">
          No, it&apos;s a new stall
        </button>
      </div>
    );

  return (
    <div className="min-h-dvh px-5 pb-10 pt-[max(18px,env(safe-area-inset-top))]">
      <button onClick={() => setStep("pin")} aria-label="Back" className="press flex h-11 w-11 items-center justify-center rounded-full bg-paper ring-1 ring-line">
        <ArrowLeft size={22} />
      </button>
      <h1 className="display mt-5 text-[38px]">
        Tell us about <span className="text-chilli">the stall</span>
      </h1>
      <p className="mt-1 text-[14px] text-muted">Five quick things. You can skip the photo.</p>

      <label className="press relative mt-5 flex h-[170px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-[26px] border-[3px] border-dashed border-line bg-paper">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo} alt="Stall" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <>
            <Camera size={30} />
            <span className="mt-2 font-bold">Snap the stall or the dish</span>
            <span className="text-[13px] text-muted">Optional, but photos get more ratings</span>
          </>
        )}
        <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={(e) => onPhoto(e.target.files?.[0])} />
      </label>

      <Field label="1. What do people call it?">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Ravi's masala puri cart" className="input" maxLength={60} />
      </Field>
      <Field label="2. Near what? (helps people find it)">
        <input value={landmark} onChange={(e) => setLandmark(e.target.value)} placeholder="e.g. Opposite the bus stop, 11th Main" className="input" maxLength={80} />
      </Field>
      <Field label="3. What do they sell?">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <Pick key={c.id} on={cat === c.id} onClick={() => setCat(c.id)}>
              {c.label}
            </Pick>
          ))}
        </div>
      </Field>
      <Field label="4. Their best dish and its price">
        <div className="flex gap-2">
          <input value={dish} onChange={(e) => setDish(e.target.value)} placeholder="Masala puri" aria-label="Best dish" className="input min-w-0 flex-1" maxLength={40} />
          <div className="input flex w-[110px] shrink-0 items-center gap-1">
            ₹
            <input value={price} onChange={(e) => setPrice(e.target.value.replace(/\D/g, "").slice(0, 4))} inputMode="numeric" placeholder="40" aria-label="Price in rupees" className="w-full bg-transparent outline-none" />
          </div>
        </div>
      </Field>
      <Field label="5. When is it usually open?">
        <div className="flex flex-wrap gap-2">
          {HOURS.map((h) => (
            <Pick key={h.id} on={hours === h.id} onClick={() => setHours(h.id)}>
              {h.label}
            </Pick>
          ))}
        </div>
      </Field>
      <Field label="Bonus: seating and what you can see">
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["standing", "🧍 Standing"],
              ["stools", "🪑 Stools"],
              ["seating", "🍽️ Seating"],
            ] as [Seating, string][]
          ).map(([id, l]) => (
            <Pick key={id} on={seating === id} onClick={() => setSeating(id)}>
              {l}
            </Pick>
          ))}
          {CUES.map((c) => (
            <Pick key={c.id} on={cues.includes(c.id)} onClick={() => setCues(cues.includes(c.id) ? cues.filter((x) => x !== c.id) : [...cues, c.id])}>
              {c.label}
            </Pick>
          ))}
        </div>
      </Field>

      <button disabled={!valid} onClick={submit} className="press mt-7 min-h-14 w-full rounded-full bg-chilli text-[18px] font-bold text-white shadow-lg disabled:bg-line disabled:text-muted disabled:shadow-none">
        {valid ? "Put it on the map 📍" : "Fill 1, 3 and 4 to continue"}
      </button>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mt-5">
      <p className="mb-2 text-[14px] font-bold">{label}</p>
      {children}
    </div>
  );
}

function Pick({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} className={`press min-h-11 rounded-full px-3.5 text-[14px] font-semibold ring-2 ${on ? "bg-ink text-cream ring-ink" : "bg-paper ring-line"}`}>
      {children}
    </button>
  );
}
