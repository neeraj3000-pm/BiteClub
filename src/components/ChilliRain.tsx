"use client";
import { useMemo } from "react";

/** Easter egg: tap the logo 7 times. */
export function ChilliRain() {
  const drops = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        left: (i * 37) % 100,
        delay: (i % 7) * 0.15,
        dur: 1.6 + ((i * 13) % 10) / 10,
        emoji: ["🌶️", "🥟", "🧅", "🍋"][i % 4],
      })),
    [],
  );
  return (
    <div className="pointer-events-none fixed inset-0 z-[70] overflow-hidden lg:absolute" aria-hidden>
      {drops.map((d, i) => (
        <span key={i} className="chilli-rain absolute -top-10 text-3xl" style={{ left: `${d.left}%`, animationDelay: `${d.delay}s`, animationDuration: `${d.dur}s` }}>
          {d.emoji}
        </span>
      ))}
    </div>
  );
}
