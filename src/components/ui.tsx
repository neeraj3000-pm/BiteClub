"use client";
import Link from "next/link";
import { Star } from "lucide-react";
import type { Stats } from "@/lib/derive";
import type { Person, Rush } from "@/lib/types";

export function Stars({ value, size = 14 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-px" aria-label={`${value.toFixed(1)} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={size} strokeWidth={0} className={i <= Math.round(value) ? "fill-chilli" : "fill-line"} />
      ))}
    </span>
  );
}

export function RatingPill({ s, dark = false }: { s: Stats; dark?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[13px] font-bold ${dark ? "bg-ink text-cream" : "bg-white text-ink"}`}>
      <Star size={12} strokeWidth={0} className="fill-chilli" />
      {s.count ? s.avg.toFixed(1) : "New"}
      <span className="font-medium opacity-60">({s.count})</span>
    </span>
  );
}

export function StatusPill({ s, compact = false }: { s: Stats; compact?: boolean }) {
  const { kind, text, minsAgo } = s.status;
  const style =
    kind === "spotted" ? "bg-[#dcf7e3] text-[#13663a]" : kind === "usual" ? "bg-[#fff1c9] text-[#7a5600]" : "bg-[#efe7db] text-muted";
  const short = kind === "spotted" ? `Open · ${minsAgo! < 60 ? `${minsAgo}m` : `${Math.round(minsAgo! / 60)}h`} ago` : kind === "usual" ? "Usually open" : "Closed now";
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[12px] font-semibold ${style}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${kind === "spotted" ? "live-dot bg-[#22c55e]" : kind === "usual" ? "bg-turmeric" : "bg-muted/50"}`} />
      {compact ? short : text}
    </span>
  );
}

export function HygieneBadge({ s, compact = false }: { s: Stats; compact?: boolean }) {
  const t = s.hygiene.tone;
  if (t === "none") return null;
  const map = {
    clean: { icon: "✨", label: "Clean", cls: "bg-leaf-soft text-leaf" },
    okay: { icon: "👌", label: "Okay", cls: "bg-[#fff1c9] text-[#7a5600]" },
    skip: { icon: "⚠️", label: "Iffy", cls: "bg-[#fde3dc] text-[#a3301b]" },
  } as const;
  const m = map[t];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[12px] font-semibold ${m.cls}`}>
      {m.icon} {compact ? m.label : s.hygiene.label}
    </span>
  );
}

export const RUSH: Record<Rush, { label: string; bars: number; note: string }> = {
  quiet: { label: "Quiet", bars: 1, note: "Walk right up" },
  busy: { label: "Busy", bars: 2, note: "Short wait" },
  packed: { label: "Packed", bars: 3, note: "Queue, but that's a good sign" },
};

export function TierBadge({ tier }: { tier: Person["tier"] }) {
  if (tier === "legend")
    return <span className="rounded-full bg-chilli px-1.5 py-px text-[10px] font-bold uppercase tracking-wide text-white">Legend</span>;
  if (tier === "streetcred")
    return <span className="rounded-full bg-leaf px-1.5 py-px text-[10px] font-bold uppercase tracking-wide text-lime">Street Cred</span>;
  return null;
}

export function Avatar({ p, size = 32 }: { p: Person; size?: number }) {
  const colors = ["bg-chilli", "bg-leaf", "bg-turmeric", "bg-sky", "bg-pink", "bg-lime"];
  const c = colors[(p.name.charCodeAt(0) + p.name.length) % colors.length];
  const dark = c === "bg-leaf" || c === "bg-chilli";
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-bold ${c} ${dark ? "text-cream" : "text-ink"}`}
      style={{ width: size, height: size, fontSize: size * 0.4 }}
    >
      {p.name
        .split(" ")
        .map((x) => x[0])
        .join("")
        .slice(0, 2)}
    </span>
  );
}

/** Round, slightly rotated sticker, like the ones stuck on a cart. */
export function Sticker({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`display inline-flex aspect-square items-center justify-center rounded-full text-center leading-[0.9] shadow-md ${className}`}>
      {children}
    </span>
  );
}

export function SectionTitle({ children, href, cta = "See all" }: { children: React.ReactNode; href?: string; cta?: string }) {
  return (
    <div className="mb-3 flex items-end justify-between px-5">
      <h2 className="display text-[26px] text-ink">{children}</h2>
      {href && (
        <Link href={href} className="text-sm font-semibold text-chilli-dark underline-offset-2 hover:underline">
          {cta}
        </Link>
      )}
    </div>
  );
}

export function Skeleton() {
  return (
    <div className="space-y-4 p-5">
      <div className="h-10 w-2/3 animate-pulse rounded-xl bg-line/60" />
      <div className="h-40 animate-pulse rounded-3xl bg-line/60" />
      <div className="h-24 animate-pulse rounded-3xl bg-line/60" />
      <div className="h-24 animate-pulse rounded-3xl bg-line/60" />
    </div>
  );
}
