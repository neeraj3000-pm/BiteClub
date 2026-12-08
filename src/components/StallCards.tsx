"use client";
import Link from "next/link";
import type { Ranked } from "@/lib/derive";
import { walkText } from "@/lib/derive";
import { HygieneBadge, RatingPill, StatusPill } from "./ui";
import { thumb } from "@/lib/photo";

const BLOCKS = ["bg-lime", "bg-pink", "bg-sky", "bg-turmeric", "bg-leaf-soft"];

/** Big colour-blocked card for horizontal carousels. */
export function BlockCard({ r, i }: { r: Ranked; i: number }) {
  const { v, s, dist } = r;
  return (
    <Link href={`/stall?id=${v.id}`} className={`press block w-[220px] shrink-0 overflow-hidden rounded-[28px] ${BLOCKS[i % BLOCKS.length]} p-2.5`}>
      <div className="relative h-[150px] overflow-hidden rounded-[20px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={v.photo} alt="" className="h-full w-full object-cover" loading="lazy" />
        <div className="absolute left-2 top-2"><StatusPill s={s} compact /></div>
        <div className="absolute bottom-2 right-2"><RatingPill s={s} /></div>
      </div>
      <div className="px-1.5 pb-1 pt-2.5">
        <p className="line-clamp-1 text-[16px] font-bold leading-tight">{v.name}</p>
        <p className="mt-0.5 line-clamp-1 text-[13px] text-ink/70">
          {v.dishes[0].name} · ₹{s.minPrice}+ · {walkText(dist)}
        </p>
      </div>
    </Link>
  );
}

/** Compact list row. */
export function RowCard({ r, rank, note }: { r: Ranked; rank?: number; note?: string }) {
  const { v, s, dist } = r;
  return (
    <Link href={`/stall?id=${v.id}`} className="press flex items-center gap-3 rounded-[22px] bg-paper p-2.5 ring-1 ring-line">
      {rank !== undefined && <span className="display w-7 shrink-0 text-center text-[30px] text-chilli">{rank}</span>}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={thumb(v.photo)} alt="" className="h-[68px] w-[68px] shrink-0 rounded-2xl object-cover" loading="lazy" />
      <div className="min-w-0 flex-1">
        <p className="line-clamp-1 text-[15px] font-bold leading-tight">{v.name}</p>
        <p className="mt-0.5 line-clamp-1 text-[12.5px] text-muted">
          {note ?? `${v.dishes[0].name} · ₹${s.minPrice}+`} · {walkText(dist)}
        </p>
        <div className="mt-1.5 flex flex-wrap gap-1">
          <RatingPill s={s} dark />
          <StatusPill s={s} compact />
          <HygieneBadge s={s} compact />
        </div>
      </div>
    </Link>
  );
}

/** Compact card for the map strip. */
export function MiniCard({ r }: { r: Ranked }) {
  const { v, s, dist } = r;
  return (
    <Link href={`/stall?id=${v.id}`} className="press flex w-[290px] shrink-0 items-center gap-3 rounded-[24px] bg-cream p-2.5 shadow-lg">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={thumb(v.photo)} alt="" className="h-[84px] w-[84px] shrink-0 rounded-[18px] object-cover" loading="lazy" />
      <div className="min-w-0 flex-1">
        <p className="line-clamp-1 text-[15px] font-bold leading-tight">{v.name}</p>
        <p className="mt-0.5 line-clamp-1 text-[12.5px] text-muted">
          {v.dishes[0].name} · ₹{s.minPrice}+ · {walkText(dist)}
        </p>
        <div className="mt-1.5 flex flex-wrap gap-1">
          <RatingPill s={s} dark />
          <StatusPill s={s} compact />
        </div>
      </div>
    </Link>
  );
}
