"use client";
import { useSyncExternalStore } from "react";

let msg: { text: string; id: number } | null = null;
const ls = new Set<() => void>();
let timer: ReturnType<typeof setTimeout> | undefined;

export function toast(text: string) {
  msg = { text, id: Date.now() };
  ls.forEach((l) => l());
  clearTimeout(timer);
  timer = setTimeout(() => {
    msg = null;
    ls.forEach((l) => l());
  }, 2800);
}

export function Toaster() {
  const m = useSyncExternalStore(
    (l) => (ls.add(l), () => ls.delete(l)),
    () => msg,
    () => null,
  );
  if (!m) return null;
  return (
    <div role="status" key={m.id} className="fade-in fixed inset-x-0 top-4 z-[80] mx-auto w-fit max-w-[90%] rounded-full bg-ink px-4 py-2.5 text-center text-sm font-semibold text-cream shadow-xl lg:absolute">
      {m.text}
    </div>
  );
}
