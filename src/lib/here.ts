"use client";
// Where "you" are. Defaults to the pilot area (Jayanagar 3rd Block) so the demo works
// for reviewers anywhere; "Use my location" switches to real GPS inside the pilot area.
import { useSyncExternalStore } from "react";
import { AREAS, HOME_AREA, type Area } from "./seed";
import { distanceM } from "./derive";

/** GPS further than this from every pilot area keeps you in Jayanagar, so the app never looks empty. */
const PILOT_RADIUS_M = 25_000;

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

export class OutsidePilot extends Error {
  constructor() {
    super("You're outside the pilot area");
  }
}

export function locateMe(): Promise<Here> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error("No GPS on this device"));
    navigator.geolocation.getCurrentPosition(
      (p) => {
        const h = { label: "Near you", lat: p.coords.latitude, lng: p.coords.longitude, gps: true };
        if (!AREA_LIST.some((a) => distanceM(h, AREAS[a]) < PILOT_RADIUS_M)) return reject(new OutsidePilot());
        set(h);
        resolve(h);
      },
      () => reject(new Error("Location permission denied")),
      { enableHighAccuracy: true, timeout: 8000 },
    );
  });
}
