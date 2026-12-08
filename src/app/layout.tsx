import type { Metadata, Viewport } from "next";
import { Anton, Bricolage_Grotesque, Noto_Sans_Kannada } from "next/font/google";
import "./globals.css";
import { DesktopAside } from "@/components/DesktopAside";
import { Suspense } from "react";
import { RegisterSW } from "@/components/RegisterSW";
import { Toaster } from "@/components/Toast";
import { NudgeWatcher } from "@/components/NudgeWatcher";

const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton" });
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage" });
// Kannada labels are small extras, so don't make the first paint wait for that font.
const kannada = Noto_Sans_Kannada({ subsets: ["kannada"], weight: ["500", "700"], variable: "--font-kannada", preload: false });

export const metadata: Metadata = {
  title: "Bite Club: rate Bengaluru's street food",
  description: "A community-built map of street food. Know what's open, what's clean, and which pani puri is actually the best. Prototype for the RockED PM assignment.",
  applicationName: "Bite Club",
  appleWebApp: { capable: true, title: "Bite Club", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#ff5a1f",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${anton.variable} ${bricolage.variable} ${kannada.variable}`}>
      <body className="antialiased">
        <div className="mx-auto flex min-h-dvh max-w-[1100px] justify-center gap-14 lg:items-center lg:py-8">
          <DesktopAside />
          {/* On desktop the app sits in a phone frame; the transform makes fixed bars stick to the frame. */}
          <main className="relative min-h-dvh w-full max-w-[430px] bg-cream lg:h-[860px] lg:min-h-0 lg:shrink-0 lg:overflow-hidden lg:rounded-[44px] lg:border-[10px] lg:border-ink lg:shadow-2xl lg:[transform:translateZ(0)]">
            <div id="app-scroll" className="min-h-dvh overflow-x-clip lg:h-full lg:min-h-0 lg:overflow-y-auto no-scrollbar">
              {children}
            </div>
            <Toaster />
            <Suspense fallback={null}>
              <NudgeWatcher />
            </Suspense>
          </main>
        </div>
        <RegisterSW />
      </body>
    </html>
  );
}
