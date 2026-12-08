"use client";
import { Bell } from "lucide-react";
import { logVisit } from "@/lib/store";
import { askNotifyPermission } from "./NudgeWatcher";
import { toast } from "./Toast";

/** Reviewer demo: pretend you just ate at a stall, then get nudged 15 seconds later. */
export function SimulateVisitButton({ vendorId, name }: { vendorId: string; name: string }) {
  return (
    <button
      onClick={async () => {
        await askNotifyPermission();
        logVisit(vendorId, "demo");
        toast(`Pretend you just ate at ${name}. Switch apps or wait 15 sec 🔔`);
      }}
      className="press flex w-full items-center gap-3 rounded-2xl bg-lime p-3 text-left ring-2 ring-leaf"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-leaf text-lime">
        <Bell size={18} />
      </span>
      <span className="flex-1">
        <span className="block text-[14.5px] font-bold text-leaf">Get the “How was it?” nudge</span>
        <span className="block text-[12.5px] text-leaf/80">Tap, then lock your phone or switch apps. It pings you in 15 sec.</span>
      </span>
      <span aria-hidden className="text-leaf">→</span>
    </button>
  );
}
