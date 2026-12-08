"use client";
// Where "you" are. Defaults to the pilot area (Jayanagar 4th Block) so the demo works
// for reviewers anywhere; "Use my location" switches to real GPS.
import { useSyncExternalStore } from "react";
import { AREAS, HOME_AREA, type Area } from "./seed";

export interface Here {
  label: string;
  lat: number;
  lng: number;
  gps: boolean;
}

let here: Here = { label: HOME_AREA, ...AREAS[HOME_AREA], gps: false };
const ls = new Set<() => void>();
const set = (h: Here) => {
  here = h;
  ls.forEach((l) => l());
};

export function useHere() {
  return useSyncExternalStore(
    (l) => (ls.add(l), () => ls.delete(l)),
    () => here,
    () => here,
  );
}

export const AREA_LIST = Object.keys(AREAS) as Area[];

export function setArea(a: Area) {
  set({ label: a, ...AREAS[a], gps: false });
}

export function locateMe(): Promise<Here> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error("No GPS on this device"));
    navigator.geolocation.getCurrentPosition(
      (p) => {
        const h = { label: "Near you", lat: p.coords.latitude, lng: p.coords.longitude, gps: true };
        set(h);
        resolve(h);
      },
      () => reject(new Error("Location permission denied")),
      { enableHighAccuracy: true, timeout: 8000 },
    );
  });
}
