"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Map, Plus, User } from "lucide-react";

const TABS = [
  { href: "/", label: "Home", Icon: Home },
  { href: "/map", label: "Map", Icon: Map },
  { href: "/add", label: "Add stall", Icon: Plus, primary: true },
  { href: "/me", label: "Me", Icon: User },
];

export function BottomNav() {
  const path = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-[430px] px-4 pb-[max(12px,env(safe-area-inset-bottom))] lg:absolute">
      <div className="flex items-center justify-around rounded-[28px] bg-ink px-2 py-2 shadow-xl">
        {TABS.map(({ href, label, Icon, primary }) => {
          const active = href === "/" ? path === "/" : path.startsWith(href);
          if (primary)
            return (
              <Link key={href} href={href} aria-label={label} className="press -mt-7 flex h-[60px] w-[60px] items-center justify-center rounded-full border-4 border-cream bg-chilli text-white shadow-lg">
                <Icon size={28} strokeWidth={2.75} />
              </Link>
            );
          return (
            <Link key={href} href={href} className={`press flex min-h-11 min-w-16 flex-col items-center justify-center gap-0.5 rounded-2xl text-[11px] font-semibold ${active ? "text-lime" : "text-cream/60"}`}>
              <Icon size={22} strokeWidth={active ? 2.5 : 2} />
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
