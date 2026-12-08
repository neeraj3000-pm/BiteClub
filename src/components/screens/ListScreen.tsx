"use client";
import { use, useMemo } from "react";
import { browser } from "react-dom";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useDB } from "@/lib/store";
import { useHere } from "@/lib/here";
import { TOP_LISTS, ranked } from "@/lib/derive";
import { RowCard } from "../StallCards";
import { Avatar, TierBadge } from "../ui";

export function ListScreen() {
  use(browser("Rankings use ratings saved on this device."));
  const params = useSearchParams();
  const db = useDB();
  const here = useHere();
  const list = TOP_LISTS.find((l) => l.slug === params.get("l")) ?? TOP_LISTS[0];
  const items = useMemo(() => list.pick(ranked(db, here)), [list, db, here]);
  const curator = list.by ? db.people.get(list.by) : undefined;
  const dark = list.color.includes("leaf") || list.color.includes("chilli");

  return (
    <div className="pb-12">
      <div className="relative overflow-hidden px-5 pb-6 pt-[max(16px,env(safe-area-inset-top))]" style={{ background: list.color }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={list.photo} alt="" className="absolute -right-10 top-10 h-[180px] w-[180px] rotate-6 rounded-full object-cover ring-[6px] ring-white/60" />
        <Link href="/" aria-label="Back" className="press relative flex h-11 w-11 items-center justify-center rounded-full bg-cream shadow">
          <ArrowLeft size={22} />
        </Link>
        <p className={`relative mt-6 text-[13px] font-bold uppercase tracking-wide ${dark ? "text-lime" : "text-ink/70"}`}>Top {items.length}</p>
        <h1 className={`display relative mt-1 max-w-[230px] text-[42px] ${dark ? "text-cream" : "text-ink"}`}>{list.title}</h1>
        {curator ? (
          <div className="relative mt-3 flex w-fit items-center gap-2 rounded-full bg-cream py-1 pl-1 pr-3">
            <Avatar p={curator} size={26} />
            <span className="text-[13px] font-bold">Curated by {curator.name}</span>
            <TierBadge tier={curator.tier} />
          </div>
        ) : (
          <p className={`relative mt-2 text-[14px] ${dark ? "text-cream/85" : "text-ink/70"}`}>{list.subtitle}. Updates live as people rate.</p>
        )}
      </div>
      <div className="mt-5 space-y-2.5 px-5">
        {items.map((r, i) => (
          <RowCard key={r.v.id} r={r} rank={i + 1} />
        ))}
      </div>
    </div>
  );
}
